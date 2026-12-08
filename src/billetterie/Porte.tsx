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
 * LES EXTRAS (vestiaire, t-shirt) ont leur code : le scan dit « extra a
 * remettre », ils ne comptent pas dans les entrees et n'entrent jamais en
 * groupe avec les billets de la commande.
 *
 * VENDRE : la vente a la porte, quand l'organisateur l'a ouverte. Comptant
 * (ou le terminal de l'organisateur) : le portier encaisse lui-meme et SONAA
 * ne prend rien. Carte, sans terminal : la porte compose la vente, un code
 * QR s'affiche, l'acheteur paie sur son telephone au compte Stripe de
 * l'organisateur ; la porte voit le paiement arriver, et les billets sont
 * deja entres. L'acheteur peut aussi acheter seul en ligne : le code QR de
 * la page de vente est la. */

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
import {
  ErreurBillets,
  annulerEnLigne,
  etatVenteParCarte,
  garderPorte,
  listePorte,
  porteGardee,
  scannerEnLigne,
  vendreALaPorte,
  vendreParCarte,
  type PorteGardee,
  type ReponseScan,
} from '../lib/billets.ts';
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
/* Combien de temps la porte attend la base avant de trancher seule sur sa
   liste, et combien de temps elle tranche seule apres une base trop lente :
   un reseau qui rame ne doit pas faire attendre la file a chaque billet. */
const ATTENTE_BASE = 1500;
const PAUSE_RESEAU = 20000;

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
  const reseauLentJusqua = useRef(0);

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

  /* Ce que la base a dit d'un billet, verse dans la liste du telephone. */
  const noterReponse = useCallback(
    (code: string, r: ReponseScan) => {
      changer((y) =>
        y.liste
          ? {
              ...y,
              liste: {
                ...y.liste,
                billets: y.liste.billets.map((b) => (b.code === code ? { ...b, statut: r.resultat === 'annule' ? 'annule' : b.statut, scanne: r.scanne ?? b.scanne, par: r.par ?? b.par ?? null } : b)),
              },
            }
          : y
      );
    },
    [changer]
  );

  /* Les entrees et les annulations gardees partent dans l'ordre ; la
     premiere qui echoue faute de reseau arrete l'envoi. L'heure qu'a notee
     la base pour une entree (la sienne si l'horloge du telephone avance)
     sert a l'annulation qui la suit. */
  const vider = useCallback(async () => {
    if (envoiEnCours.current || !navigator.onLine) return;
    const file = pRef.current.enAttente;
    if (file.length === 0) return;
    envoiEnCours.current = true;
    const faits = new Set<string>();
    const heures = new Map<string, string>();
    for (const [i, a] of file.entries()) {
      const s = { evenement, cle, code: a.code, portier: pRef.current.portier, quand: a.quand };
      try {
        if (a.action === 'annule') await annulerEnLigne({ ...s, entree: a.entree ? (heures.get(`${a.code}|${a.entree}`) ?? a.entree) : null });
        else {
          const r = await scannerEnLigne(s);
          if (r.resultat === 'entre' && r.scanne) heures.set(`${a.code}|${a.quand}`, r.scanne);
          /* Une action plus loin dans la file sur ce billet garde le dessus. */
          if (!file.slice(i + 1).some((b) => b.code === a.code)) noterReponse(a.code, r);
        }
        faits.add(cleAction(a));
      } catch (e) {
        if (e instanceof ErreurBillets && e.statut === 400) faits.add(cleAction(a));
        else break;
      }
    }
    envoiEnCours.current = false;
    if (faits.size > 0) changer((x) => ({ ...x, enAttente: x.enAttente.filter((a) => !faits.has(cleAction(a))) }));
  }, [evenement, cle, changer, noterReponse]);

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

  /* LA BASE TRANCHE QUAND ELLE REPOND A TEMPS. Elle seule sait ce que les
     autres portes viennent de faire : sur la seule liste du telephone, deux
     portes en ligne laissaient passer la meme capture d'ecran tant que la
     synchro (quinze secondes) n'avait pas tourne. Rend null quand la porte
     doit trancher seule : hors reseau, base lente ou en panne, ou une action
     sur ce billet encore en file (la base ne la connait pas encore). */
  const demanderALaBase = useCallback(
    async (code: string, quand: string): Promise<ReponseScan | 'refus' | null> => {
      if (!navigator.onLine || Date.now() < reseauLentJusqua.current) return null;
      if (pRef.current.enAttente.some((a) => a.code === code)) return null;
      const arret = new AbortController();
      const minuterie = window.setTimeout(() => arret.abort(), ATTENTE_BASE);
      try {
        return await scannerEnLigne({ evenement, cle, code, portier: pRef.current.portier, quand }, arret.signal);
      } catch (e) {
        if (e instanceof ErreurBillets && e.statut === 403) return 'refus';
        reseauLentJusqua.current = Date.now() + PAUSE_RESEAU;
        return null;
      } finally {
        window.clearTimeout(minuterie);
      }
    },
    [evenement, cle]
  );

  /* Faire entrer un code : la base d'abord, la liste du telephone si elle
     ne repond pas. Un billet achete il y a dix secondes, absent de la liste,
     passe donc aussi. */
  const entrer = useCallback(
    async (code: string) => {
      const x = pRef.current;
      const liste = x.liste?.billets ?? [];
      const b = liste.find((y) => y.code === code) ?? null;
      if (b && b.statut === 'valide' && !b.scanne && reglages.types.length > 0 && !reglages.types.includes(b.type)) {
        montrer({ issue: 'porte', billet: b, autres: 0, groupe: 0 });
        return;
      }
      const quand = new Date().toISOString();
      const base = await demanderALaBase(code, quand);
      if (base === 'refus') {
        setRefus(true);
        return;
      }
      if (base) {
        noterReponse(code, base);
        const genre = base.genre ?? b?.genre;
        const billet: BilletDeLaListe | null = base.type
          ? {
              ...(b ?? {}),
              code,
              type: base.type,
              nom: base.nom ?? '',
              statut: base.resultat === 'annule' ? 'annule' : 'valide',
              scanne: base.scanne,
              par: base.par,
              ...(genre ? { genre } : {}),
            }
          : b;
        const apres = pRef.current.liste?.billets ?? [];
        const autres = base.resultat === 'entre' && billet?.genre !== 'extra' ? billetsDeLaCommande(apres, code).length : 0;
        montrer({ issue: base.resultat, billet, autres, groupe: 0 });
        if (!b && base.resultat === 'entre') void charger();
        return;
      }
      const local = scannerHorsReseau(liste, code, x.portier, quand);
      montrer({
        issue: local.resultat,
        billet: local.billet,
        autres: local.resultat === 'entre' && local.billet?.genre !== 'extra' ? billetsDeLaCommande(local.liste, code).length : 0,
        groupe: 0,
      });
      if (local.resultat !== 'entre') return;
      changer((y) => ({ ...y, liste: y.liste ? { ...y.liste, billets: local.liste } : y.liste, enAttente: [...y.enAttente, { code, quand, action: 'entre' }] }));
      void vider();
    },
    [reglages.types, montrer, changer, vider, charger, demanderALaBase, noterReponse]
  );

  /* Les autres billets de la commande, d'un coup : la base aussi, chacun
     son tour de verrou, et la liste du telephone pour ceux qu'elle n'a pas
     pu trancher. */
  const entrerGroupe = async (code: string): Promise<void> => {
    const x = pRef.current;
    const quand = new Date().toISOString();
    const autres = billetsDeLaCommande(x.liste?.billets ?? [], code).filter((b) => reglages.types.length === 0 || reglages.types.includes(b.type));
    const reponses = await Promise.all(autres.map((b) => demanderALaBase(b.code, quand)));
    if (reponses.includes('refus')) {
      setRefus(true);
      return;
    }
    let entres = 0;
    const seuls: string[] = [];
    autres.forEach((b, i) => {
      const r = reponses[i];
      if (r && r !== 'refus') {
        noterReponse(b.code, r);
        if (r.resultat === 'entre') entres += 1;
      } else seuls.push(b.code);
    });
    let liste = pRef.current.liste?.billets ?? [];
    const actions: ActionPorte[] = [];
    for (const c of seuls) {
      const r = scannerHorsReseau(liste, c, x.portier, quand);
      if (r.resultat !== 'entre') continue;
      liste = r.liste;
      actions.push({ code: c, quand, action: 'entre' });
    }
    if (actions.length > 0) changer((y) => ({ ...y, liste: y.liste ? { ...y.liste, billets: liste } : y.liste, enAttente: [...y.enAttente, ...actions] }));
    montrer({ issue: 'entre', billet: verdict?.billet ?? null, autres: 0, groupe: entres + actions.length + 1 });
    if (actions.length > 0) void vider();
  };

  /* Annuler une entree : on dit a la base laquelle (son heure), pour ne pas
     effacer celle qu'une autre porte aurait faite entre-temps. */
  const annuler = (code: string): void => {
    const quand = new Date().toISOString();
    const entree = pRef.current.liste?.billets.find((b) => b.code === code)?.scanne ?? null;
    changer((y) => ({
      ...y,
      liste: y.liste ? { ...y.liste, billets: annulerHorsReseau(y.liste.billets, code) } : y.liste,
      enAttente: [...y.enAttente, { code, quand, action: 'annule', entree }],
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
        /* Le carre du milieu a pleine resolution jusqu'a 720 pixels : reduit
           a 600, un billet tenu a bout de bras tombait a trois pixels par
           module. Une image sur deux est lissee, pour les salles sombres. */
        let image = 0;
        while (actif) {
          let lu: string | null = null;
          if (v.readyState >= 2 && v.videoWidth > 0) {
            if (natif) lu = (await natif.detect(v).catch(() => []))[0]?.rawValue ?? null;
            else if (ctx) {
              const cote = Math.min(v.videoWidth, v.videoHeight);
              const k = Math.min(1, 720 / cote);
              toile.width = toile.height = Math.round(cote * k);
              ctx.drawImage(v, (v.videoWidth - cote) / 2, (v.videoHeight - cote) / 2, cote, cote, 0, 0, toile.width, toile.height);
              image += 1;
              lu = lireQR(ctx.getImageData(0, 0, toile.width, toile.height), image % 2 === 0);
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
  /* Le compteur ne compte que les entrees : un extra remis n'en est pas une. */
  const valides = billets.filter((b) => b.statut === 'valide' && b.genre !== 'extra');
  const entres = valides.filter((b) => b.scanne).length;
  const extraVu = verdict?.billet?.genre === 'extra';
  const motVerdict = (v: Verdict): string =>
    v.groupe > 1
      ? t.bil.porteGroupeEntre(v.groupe)
      : v.issue === 'porte'
        ? t.bil.porteMauvaisePorte
        : extraVu && v.issue === 'entre'
          ? t.bil.porteExtraRemis
          : extraVu && v.issue === 'deja'
            ? t.bil.porteExtraDeja
            : t.bil.porteResultats[v.issue];
  const typesConnus = [...new Set(billets.filter((b) => b.statut === 'valide').map((b) => b.type))].sort((a, b) => a.localeCompare(b, 'fr'));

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
          <strong>{motVerdict(verdict)}</strong>
          {verdict.billet && (
            <span>
              {verdict.billet.type} · {verdict.billet.nom}
              {verdict.issue === 'deja' && verdict.billet.scanne ? ` · ${t.bil.porteDeja(heure(verdict.billet.scanne), verdict.billet.par ?? null)}` : ''}
            </span>
          )}
          {verdict.issue === 'entre' && verdict.groupe === 0 && verdict.billet && (
            <span className="bil-verdict-actions">
              {verdict.autres > 0 && (
                <button type="button" className="bil-bouton-discret" onClick={() => void entrerGroupe(verdict.billet?.code ?? '')}>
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
              {b.genre === 'extra' ? ` · ${t.bil.porteExtra}` : ''}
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

/* Une vente par carte en cours : le code QR a faire scanner, puis ce que
   la base en dit, toutes les trois secondes. */
interface VenteCarte {
  readonly commande: string;
  readonly montant: number;
  readonly lien: string;
  readonly statut: 'ouverte' | 'payee' | 'expiree' | 'remboursee';
  readonly billets: number;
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
  const [mode, setMode] = useState<'comptant' | 'carte'>('comptant');
  const [envoi, setEnvoi] = useState(false);
  const [recu, setRecu] = useState<{ montant: number; billets: number } | null>(null);
  const [carte, setCarte] = useState<VenteCarte | null>(null);
  const [erreur, setErreur] = useState('');
  const choisi = types.find((x) => x.id === type) ?? null;
  const lienAchat = lienDeVente(evenement);
  const parCarte = mode === 'carte' && liste?.carte === true;
  const prixDe = (x: (typeof types)[number]): number => (parCarte ? (x.carte ?? x.prix) : x.prix);
  const apresRef = useRef(apres);
  apresRef.current = apres;

  /* Le paiement sur le telephone de l'acheteur : la porte demande ou il en
     est tant que la vente est ouverte. Payee, les billets sont deja entres. */
  const commandeCarte = carte?.statut === 'ouverte' ? carte.commande : null;
  useEffect(() => {
    if (!commandeCarte) return;
    let actif = true;
    const minuteur = window.setInterval(() => {
      if (!navigator.onLine) return;
      etatVenteParCarte(evenement, cle, commandeCarte).then(
        (r) => {
          if (!actif || r.statut === 'ouverte') return;
          setCarte((c) => (c && c.commande === commandeCarte ? { ...c, statut: r.statut, billets: r.billets } : c));
          if (r.statut === 'payee') apresRef.current();
        },
        () => undefined
      );
    }, 3000);
    return () => {
      actif = false;
      window.clearInterval(minuteur);
    };
  }, [evenement, cle, commandeCarte]);

  const vendre = async (): Promise<void> => {
    if (!choisi || envoi) return;
    setEnvoi(true);
    setErreur('');
    setRecu(null);
    try {
      if (parCarte) {
        const r = await vendreParCarte({ evenement, cle, type: choisi.id, quantite, nom, portier });
        setCarte({ ...r, statut: 'ouverte', billets: 0 });
      } else {
        const r = await vendreALaPorte({ evenement, cle, type: choisi.id, quantite, nom, portier });
        setRecu(r);
        apres();
      }
      setNom('');
      setQuantite(1);
    } catch (x) {
      setErreur(x instanceof ErreurBillets ? (t.bil.erreurs[x.code] ?? t.bil.erreurAutre) : t.bil.erreurAutre);
    }
    setEnvoi(false);
  };

  if (carte)
    return (
      <section className="bil-porte-vente">
        {carte.statut === 'ouverte' && (
          <>
            <p className="bil-total">{t.bil.porteCarteMontrer(argent(carte.montant))}</p>
            <div className="bil-qr-cadre">
              <CodeQR texte={carte.lien} />
            </div>
            <p className="bil-note" role="status">
              {t.bil.porteCarteAttente}
            </p>
          </>
        )}
        {carte.statut === 'payee' && (
          <p className="bil-ok" role="status">
            {t.bil.porteCartePayee(carte.billets)}
          </p>
        )}
        {(carte.statut === 'expiree' || carte.statut === 'remboursee') && (
          <p className="bil-alerte" role="status">
            {t.bil.porteCarteExpiree}
          </p>
        )}
        <button type="button" className={carte.statut === 'ouverte' ? 'bil-lien' : 'bil-bouton'} onClick={() => setCarte(null)}>
          {carte.statut === 'ouverte' ? t.bil.porteCarteAbandonner : t.bil.porteNouvelleVente}
        </button>
      </section>
    );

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
          {liste.carte && (
            <fieldset className="bil-cases bil-cases-ligne">
              <label>
                <input type="radio" name="mode" checked={mode === 'comptant'} onChange={() => setMode('comptant')} />
                {t.bil.porteModeComptant}
              </label>
              <label>
                <input type="radio" name="mode" checked={mode === 'carte'} onChange={() => setMode('carte')} />
                {t.bil.porteVenteCarte}
              </label>
            </fieldset>
          )}
          <fieldset className="bil-cases">
            <legend>{t.bil.porteVenteType}</legend>
            {types.map((x) => (
              <label key={x.id}>
                <input type="radio" name="type" value={x.id} disabled={x.restant <= 0} checked={type === x.id} onChange={() => setType(x.id)} />
                {x.nom} · {prixDe(x) === 0 ? t.bil.gratuit : argent(prixDe(x))}
                {x.genre === 'extra' ? ` · ${t.bil.porteExtra}` : ''}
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
          {choisi && !parCarte && <p className="bil-total">{t.bil.porteVenteAEncaisser(argent(choisi.prix * quantite))}</p>}
          {choisi && parCarte && <p className="bil-total">{argent(prixDe(choisi) * quantite)}</p>}
          <button type="submit" className="bil-bouton" disabled={!choisi || envoi || !enLigne || (parCarte && prixDe(choisi) === 0)}>
            {parCarte ? t.bil.porteVenteCarte : t.bil.porteVenteValider}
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
          <p className="bil-note">{parCarte ? t.bil.porteCarteNote : t.bil.porteVenteNote}</p>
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
