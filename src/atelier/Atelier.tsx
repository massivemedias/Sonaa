/* L'ATELIER DE DESIGN. Mika, le 26 decembre 2026 : « pourrais-tu faire un
 * panneau couleur ou selection de font, juste pour moi [...] un petit truc qui
 * se lance en bas a gauche, retractable, avec un bouton selection de bloc [...]
 * et exporter un prompt pour corriger ».
 *
 * TOUT PASSE PAR UNE FEUILLE DE STYLE posee en fin de page : la page change a
 * l'instant, et l'enlever rend le site tel qu'il est publie. Voir reglages.ts,
 * viser.ts et ADR-143. */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { T } from '../langue/atelier.ts';
import { deplacer, feuille, lire, nombre, prompt, ranger, regler, reglerLeSite, VIDE, type Reglages } from './reglages.ts';
import { enHexa, mots, pareils, porteur, seul, sousLaSouris, traceDe } from './viser.ts';
import './atelier.css';

const REPLI = "'Google Sans', 'Google Sans Ext', system-ui, sans-serif";
/* Les deux du site, puis des polices de Google : grasses et rondes d'abord. */
const POLICES = [
  'Caprasimo', 'Google Sans', 'Chango', 'Shrikhand', 'Titan One', 'Lilita One', 'Bagel Fat One', 'Modak',
  'Rammetto One', 'Bowlby One', 'Alfa Slab One', 'Ultra', 'Abril Fatface', 'Chonburi', 'Righteous', 'Fascinate',
  'Gloock', 'Young Serif', 'DM Serif Display', 'Fraunces', 'Playfair Display', 'Bricolage Grotesque', 'Syne',
  'Archivo Black', 'Dela Gothic One', 'Space Grotesk', 'Outfit', 'Sora', 'Poppins', 'DM Sans', 'Nunito', 'Work Sans',
] as const;
const DU_SITE = new Set<string>(['Caprasimo', 'Google Sans']);
type Variable = keyof typeof T.couleurs;
const VARIABLES = Object.keys(T.couleurs) as Variable[];

const premiere = (pile: string): string => (pile.split(',')[0] ?? '').trim().replace(/^['"]|['"]$/g, '');
const pileDe = (nom: string): string =>
  nom === 'Caprasimo' ? `'Caprasimo', 'Sonaa Titre Ext', ${REPLI}` : `'${nom.replace(/['"\\;{}]/g, '')}', ${REPLI}`;

/** Une police de Google arrive au premier usage. La deuxieme demande, avec ses
    graisses, echoue sans mal pour celles qui n'en ont qu'une. */
function charger(nom: string): void {
  if (!nom || DU_SITE.has(nom)) return;
  const id = `atelier-police-${nom.replace(/\W+/g, '-')}`;
  if (document.getElementById(id)) return;
  for (const [i, suite] of ['', ':wght@400;500;700'].entries()) {
    const lien = document.createElement('link');
    lien.rel = 'stylesheet';
    lien.id = i === 0 ? id : `${id}-graisses`;
    lien.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(nom).replace(/%20/g, '+')}${suite}&display=swap`;
    document.head.append(lien);
  }
}

function poser(id: string, css: string): void {
  let style = document.getElementById(id);
  if (!style) {
    style = document.createElement('style');
    style.id = id;
  }
  if (style.textContent !== css) style.textContent = css;
  /* Toujours la derniere : une page ouverte apres apporte ses feuilles. */
  if (document.head.lastElementChild !== style) document.head.append(style);
}

function Couleur({ nom, valeur, palette, change, onValeur, onRemettre }: {
  nom: string; valeur: string | null; palette: readonly string[]; change: boolean;
  onValeur: (v: string) => void; onRemettre: () => void;
}) {
  const [ecrit, setEcrit] = useState<string | null>(null);
  return (
    <div className="atelier-champ">
      <Nom nom={nom} change={change} onRemettre={onRemettre} />
      <div className="atelier-couleur">
        <input type="color" aria-label={nom} value={valeur ?? '#211710'} onChange={(e) => onValeur(e.target.value)} />
        <input
          type="text"
          aria-label={`${nom} #`}
          value={ecrit ?? valeur ?? T.aucune}
          spellCheck={false}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            const brut = e.target.value.trim();
            setEcrit(brut);
            const v = brut.startsWith('#') ? brut : `#${brut}`;
            if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v)) onValeur(enHexa(v) ?? v);
          }}
          onBlur={() => setEcrit(null)}
        />
      </div>
      {palette.length > 0 && (
        <div className="atelier-palette">
          {palette.map((c) => (
            <button key={c} type="button" title={c} aria-label={c} style={{ background: c }} onClick={() => onValeur(c)} />
          ))}
        </div>
      )}
    </div>
  );
}

/** La cible, comme celle de l'inspecteur du navigateur. */
function Mire() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <circle cx="12" cy="12" r="6.5" />
      <path d="M12 1.5v7M12 15.5v7M1.5 12h7M15.5 12h7" />
    </svg>
  );
}

function Nom({ nom, change, onRemettre }: { nom: string; change: boolean; onRemettre: () => void }) {
  return (
    <div className="atelier-nom">
      <span>{nom}</span>
      {change && (
        <button type="button" className="atelier-rendre" title={T.remettre} aria-label={`${T.remettre} : ${nom}`} onClick={onRemettre}>
          ↺
        </button>
      )}
    </div>
  );
}

function Curseur({ nom, valeur, min, max, cran, change, onValeur, onRemettre }: {
  nom: string; valeur: number; min: number; max: number; cran: number; change: boolean;
  onValeur: (v: number) => void; onRemettre: () => void;
}) {
  const v = Number(valeur.toFixed(3));
  return (
    <div className="atelier-champ">
      <Nom nom={nom} change={change} onRemettre={onRemettre} />
      <div className="atelier-curseur">
        <input type="range" aria-label={nom} min={min} max={max} step={cran} value={v} onChange={(e) => onValeur(Number(e.target.value))} />
        <input type="number" aria-label={nom} min={min} step={cran} value={v} onChange={(e) => {
          if (e.target.value !== '' && Number.isFinite(e.target.valueAsNumber)) onValeur(e.target.valueAsNumber);
        }} />
      </div>
    </div>
  );
}

function Police({ nom, valeur, change, onValeur, onRemettre }: {
  nom: string; valeur: string; change: boolean; onValeur: (pile: string) => void; onRemettre: () => void;
}) {
  const [autre, setAutre] = useState('');
  const connue = (POLICES as readonly string[]).includes(valeur);
  const prendre = (police: string): void => {
    charger(police);
    onValeur(pileDe(police));
  };
  return (
    <div className="atelier-champ">
      <Nom nom={nom} change={change} onRemettre={onRemettre} />
      <select aria-label={nom} value={valeur} onChange={(e) => prendre(e.target.value)}>
        {!connue && <option value={valeur}>{valeur}</option>}
        {POLICES.map((p) => <option key={p} value={p}>{p}</option>)}
      </select>
      <form className="atelier-autre" onSubmit={(e) => {
        e.preventDefault();
        if (autre.trim()) prendre(autre.trim());
      }}>
        <input type="text" value={autre} placeholder={T.autrePolice} aria-label={T.autrePolice} onChange={(e) => setAutre(e.target.value)} />
        <button type="submit">{T.essayer}</button>
      </form>
    </div>
  );
}

export function Atelier() {
  const [r, setR] = useState<Reglages>(lire);
  const [ouvert, setOuvert] = useState(false);
  const [choix, setChoix] = useState(false);
  const [el, setEl] = useState<Element | null>(null);
  const [tous, setTous] = useState(false);
  const [avant, setAvant] = useState(false);
  /* A gauche, sauf quand il cacherait le bloc qu'on regle. */
  const [droite, setDroite] = useState(false);
  const [texte, setTexte] = useState<{ prompt: string; copie: boolean } | null>(null);
  const passe = useRef<Reglages[]>([]);
  const dernier = useRef({ cle: '', quand: 0 });
  const zone = useRef<HTMLTextAreaElement>(null);
  const cadreVise = useRef<HTMLDivElement>(null);
  const nomVise = useRef<HTMLDivElement>(null);

  /* Avant la peinture : la page suit la main. */
  useLayoutEffect(() => {
    poser('atelier-reglages', avant ? '' : feuille(r));
    ranger(r);
  }, [r, avant]);
  useEffect(() => {
    for (const pile of [...Object.entries(r.site.apres), ...r.regles.flatMap((x) => Object.entries(x.apres))]) {
      if (pile[0].includes('police') || pile[0] === 'font-family') charger(premiere(pile[1]));
    }
    /* Au depart seulement : apres, chaque choix charge la sienne. */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Une page nouvelle : le bloc choisi n'y est plus, et ses feuilles de style
     arrivent apres la notre. */
  useEffect(() => {
    const suivre = new MutationObserver(() => {
      const style = document.getElementById('atelier-reglages');
      if (style && document.head.lastElementChild !== style && !/^atelier-/.test(document.head.lastElementChild?.id ?? '')) document.head.append(style);
    });
    suivre.observe(document.head, { childList: true });
    const partir = (): void => setEl(null);
    window.addEventListener('hashchange', partir);
    return () => {
      suivre.disconnect();
      window.removeEventListener('hashchange', partir);
    };
  }, []);

  /* Un curseur tire ne compte que pour un pas dans Annuler. */
  const changer = useCallback((cle: string, suite: (de: Reglages) => Reglages): void => {
    const quand = Date.now();
    setAvant(false);
    setTexte(null);
    setR((de) => {
      const vers = suite(de);
      if (vers === de) return de;
      if (dernier.current.cle !== cle || quand - dernier.current.quand > 800) {
        if (passe.current[passe.current.length - 1] !== de) passe.current.push(de);
      }
      dernier.current = { cle, quand };
      return vers;
    });
  }, []);

  const cadre = el && el.isConnected ? (tous ? pareils(el) : seul(el)) : null;

  /* LA CIBLE. La souris est prise a la page : un lien clique ne s'ouvre pas.
     Elle reste allumee d'un bloc a l'autre, jusqu'a Echap ou un clic dessus. */
  useEffect(() => {
    if (!choix) return;
    let vise: Element | null = null;
    poser('atelier-vise', '*{pointer-events:auto!important}html:root body *{cursor:crosshair!important}html:root body .atelier *{cursor:pointer!important}');
    const contour = (e: Element | null): void => {
      vise = e;
      const c = cadreVise.current;
      if (!c) return;
      c.hidden = !e;
      if (nomVise.current) nomVise.current.hidden = !e;
      if (!e) return;
      /* Une bande s'eclaire tout le long de son virage. */
      const t = traceDe(e);
      const b = e.getBoundingClientRect();
      Object.assign(
        c.style,
        t
          ? {
              left: `${t.gauche}px`, top: `${t.haut}px`, width: `${t.droite - t.gauche}px`, height: `${t.bas - t.haut}px`,
              borderWidth: `0 ${t.large}px ${t.large}px 0`, borderBottomRightRadius: `${t.rayon}px`,
            }
          : { left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px`, borderWidth: '', borderBottomRightRadius: '' }
      );
      c.classList.toggle('atelier-vise-bande', t !== null);
      if (nomVise.current) nomVise.current.textContent = mots(e);
    };
    const chezNous = (e: Event): boolean => e.target instanceof Element && e.target.closest('.atelier') !== null;
    const bouge = (e: PointerEvent): void => {
      const sous = chezNous(e) ? null : sousLaSouris(e.clientX, e.clientY);
      if (sous !== vise) contour(sous);
      /* Le nom suit la souris : un grand bloc a son bord hors de l'ecran. */
      const n = nomVise.current;
      if (n) {
        n.hidden = !sous;
        n.style.left = `${Math.min(e.clientX + 16, window.innerWidth - n.offsetWidth - 8)}px`;
        n.style.top = `${e.clientY > 60 ? e.clientY - 38 : e.clientY + 24}px`;
      }
    };
    /* La page glisse sous le cadre : il se repose au prochain mouvement. */
    const glisse = (): void => contour(null);
    const garder = (e: Event): void => {
      if (chezNous(e)) return;
      e.preventDefault();
      e.stopPropagation();
    };
    const clic = (e: MouseEvent): void => {
      if (chezNous(e)) return;
      garder(e);
      const sous = sousLaSouris(e.clientX, e.clientY);
      if (sous) {
        setEl(sous);
        setTous(false);
        /* Le panneau change de bord seulement s'il cachait le bloc. */
        const b = sous.getBoundingClientRect();
        const aGauche = b.left < 340;
        const aDroite = b.right > window.innerWidth - 340;
        if (aGauche !== aDroite) setDroite(aGauche);
      }
    };
    const touche = (e: KeyboardEvent): void => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      setChoix(false);
    };
    contour(null);
    window.addEventListener('pointermove', bouge, true);
    window.addEventListener('scroll', glisse, true);
    for (const n of ['pointerdown', 'pointerup', 'mousedown', 'mouseup']) window.addEventListener(n, garder, true);
    window.addEventListener('click', clic, true);
    window.addEventListener('keydown', touche, true);
    return () => {
      contour(null);
      window.removeEventListener('pointermove', bouge, true);
      window.removeEventListener('scroll', glisse, true);
      for (const n of ['pointerdown', 'pointerup', 'mousedown', 'mouseup']) window.removeEventListener(n, garder, true);
      window.removeEventListener('click', clic, true);
      window.removeEventListener('keydown', touche, true);
      document.getElementById('atelier-vise')?.remove();
    };
  }, [choix]);

  /* Le bloc pris se montre une seconde, puis le trait s'en va : il cacherait
     ce qu'on regle. */
  useEffect(() => {
    if (!cadre) return;
    poser('atelier-pris', `html:root ${cadre}{outline:3px solid #ff7a00!important;outline-offset:2px!important}`);
    const oter = (): void => document.getElementById('atelier-pris')?.remove();
    const fin = window.setTimeout(oter, 1200);
    return () => {
      window.clearTimeout(fin);
      oter();
    };
  }, [cadre]);

  useEffect(() => {
    if (texte && !texte.copie) zone.current?.select();
  }, [texte]);

  const palette = VARIABLES.slice(0, 9).flatMap((v) => {
    const c = r.site.apres[v] ?? enHexa(getComputedStyle(document.documentElement).getPropertyValue(v));
    return c ? [c] : [];
  });

  const exporter = async (): Promise<void> => {
    const p = prompt(r, `${window.innerWidth} x ${window.innerHeight}`);
    let copie = false;
    try {
      await navigator.clipboard.writeText(p);
      copie = true;
    } catch {
      /* Presse-papiers refuse : le texte se montre, deja choisi. */
    }
    setTexte({ prompt: p, copie });
  };

  const total = nombre(r);

  const cible = (
    <button type="button" className="atelier-choisir" aria-pressed={choix} title={T.choisir} onClick={() => setChoix(!choix)}>
      <Mire />
      {choix ? T.choisis : T.choisir}
    </button>
  );
  const vise = (
    <>
      <div ref={cadreVise} className="atelier atelier-vise" aria-hidden="true" hidden />
      <div ref={nomVise} className="atelier atelier-nom-vise" aria-hidden="true" hidden />
    </>
  );

  /* Replie, ou la cible allumee sans bloc encore : rien qu'une barre, la page
     doit se voir en entier. */
  if (!ouvert || (choix && !cadre)) {
    return createPortal(
      <>
        <div className="atelier atelier-ferme">
          <button type="button" className="atelier-choisir" aria-pressed={choix} aria-label={T.choisir} title={T.choisir}
            onClick={() => { setOuvert(true); setChoix(!choix); }}>
            <Mire />
            {choix && T.choisis}
          </button>
          {!choix && <button type="button" className="atelier-ouvrir" onClick={() => setOuvert(true)}>{T.ouvrir}</button>}
        </div>
        {vise}
      </>,
      document.body
    );
  }

  const bloc = (): React.ReactNode => {
    if (!el || !cadre) return null;
    const style = getComputedStyle(el);
    const viser = (e: Element): string => (tous ? pareils(e) : seul(e));
    const page = window.location.pathname + window.location.hash;
    const regleDe = (sel: string) => r.regles.find((x) => x.sel === sel);
    const la = (prop: string): string | undefined => regleDe(cadre)?.apres[prop];
    const lu = (prop: string): string => la(prop) ?? style.getPropertyValue(prop);
    const mettre = (prop: string, v: string | null, cible: Element = el, etait?: string): void => {
      const sel = viser(cible);
      const de = etait ?? getComputedStyle(cible).getPropertyValue(prop).trim();
      changer(`${sel} ${prop}`, (d) => regler(d, { sel, page, mots: mots(cible) }, prop, de, v));
    };
    const corps = parseFloat(lu('font-size')) || 16;
    const espace = lu('letter-spacing');
    const ligne = lu('line-height');
    const enEm = espace.endsWith('em') ? parseFloat(espace) : (parseFloat(espace) || 0) / corps;
    const interligne = ligne.endsWith('px') ? parseFloat(ligne) / corps : parseFloat(ligne) || 1.2;
    const fond = porteur(el);
    const selFond = viser(fond.el);
    const fondMis = regleDe(selFond)?.apres[fond.prop];
    const fondLu = getComputedStyle(fond.el).getPropertyValue(fond.prop);
    const n = document.querySelectorAll(pareils(el)).length;
    const curseurs = [
      { prop: 'font-size', nom: T.taille, v: corps, min: 8, max: 220, cran: 1, u: 'px' },
      { prop: 'font-weight', nom: T.graisse, v: parseFloat(lu('font-weight')) || 400, min: 100, max: 900, cran: 100, u: '' },
      { prop: 'letter-spacing', nom: T.lettres, v: enEm, min: -0.1, max: 0.4, cran: 0.005, u: 'em' },
      { prop: 'line-height', nom: T.lignes, v: interligne, min: 0.7, max: 2.4, cran: 0.05, u: '' },
      { prop: 'padding', nom: T.marge, v: parseFloat(lu('padding')) || 0, min: 0, max: 120, cran: 1, u: 'px' },
      { prop: 'border-radius', nom: T.coins, v: parseFloat(lu('border-radius')) || 0, min: 0, max: 120, cran: 1, u: 'px' },
    ];
    const changerDeCible = (large: boolean): void => {
      if (large === tous) return;
      const paires = [el, fond.el].map((e) => (large ? [seul(e), pareils(e)] : [pareils(e), seul(e)]) as [string, string]);
      setTous(large);
      changer('cible', (d) => paires.reduce((x, [de, vers]) => deplacer(x, de, vers), d));
    };
    return (
      <section className="atelier-bloc">
        <p className="atelier-mots">{mots(el)}</p>
        <div className="atelier-cible">
          <button type="button" aria-pressed={!tous} onClick={() => changerDeCible(false)}>{T.seul}</button>
          {n > 1 && <button type="button" aria-pressed={tous} onClick={() => changerDeCible(true)}>{T.pareils(n)}</button>}
          {el.parentElement && el.parentElement !== document.body && el.parentElement.id !== 'root' && (
            <button type="button" onClick={() => { setEl(el.parentElement); setTous(false); }}>{T.autour}</button>
          )}
        </div>
        {!fond.forme && (
          <Couleur nom={T.texte} valeur={enHexa(lu('color'))} palette={palette} change={la('color') !== undefined}
            onValeur={(v) => mettre('color', v, el, enHexa(style.color) ?? T.aucune)} onRemettre={() => mettre('color', null)} />
        )}
        <Couleur nom={fond.forme ? T.forme : T.bloc} valeur={enHexa(fondMis ?? fondLu)} palette={palette} change={fondMis !== undefined}
          onValeur={(v) => mettre(fond.prop, v, fond.el, enHexa(fondLu) ?? T.aucune)} onRemettre={() => mettre(fond.prop, null, fond.el)} />
        {!fond.forme && (
          <>
            <Police nom={T.police} valeur={premiere(lu('font-family'))} change={la('font-family') !== undefined}
              onValeur={(v) => mettre('font-family', v)} onRemettre={() => mettre('font-family', null)} />
            {curseurs.map((c) => (
              <Curseur key={c.prop} nom={c.nom} valeur={c.v} min={c.min} max={c.max} cran={c.cran} change={la(c.prop) !== undefined}
                onValeur={(v) => mettre(c.prop, `${v}${c.u}`)} onRemettre={() => mettre(c.prop, null)} />
            ))}
          </>
        )}
      </section>
    );
  };

  const racine = getComputedStyle(document.documentElement);
  const site = (cle: string, v: string | null): void => {
    const de = racine.getPropertyValue(cle).trim();
    changer(cle, (d) => reglerLeSite(d, cle, de, v));
  };

  return createPortal(
    <>
    <div className={droite ? 'atelier atelier-droite' : 'atelier'} role="region" aria-label={T.ouvrir}>
      <header className="atelier-tete">
        <strong>{T.ouvrir}</strong>
        <span>
          <button type="button" onClick={() => setDroite(!droite)}>{droite ? T.aGauche : T.aDroite}</button>
          <button type="button" onClick={() => { setChoix(false); setOuvert(false); }}>{T.replier}</button>
        </span>
      </header>
      {cible}
      <div className="atelier-corps">
        {bloc()}
        <details className="atelier-site" open={!el || undefined}>
          <summary>{T.site}</summary>
          {(['--police-titre', '--police'] as const).map((cle) => (
            <Police key={cle} nom={cle === '--police' ? T.policeTextes : T.policeTitres}
              valeur={premiere(r.site.apres[cle] ?? racine.getPropertyValue(cle))} change={cle in r.site.apres}
              onValeur={(v) => site(cle, v)} onRemettre={() => site(cle, null)} />
          ))}
          <div className="atelier-variables">
            {VARIABLES.map((cle) => (
              <Couleur key={cle} nom={T.couleurs[cle]} valeur={r.site.apres[cle] ?? enHexa(racine.getPropertyValue(cle))} palette={[]}
                change={cle in r.site.apres} onValeur={(v) => site(cle, v)} onRemettre={() => site(cle, null)} />
            ))}
          </div>
        </details>
        <p className="atelier-note">{T.note}</p>
      </div>
      <footer className="atelier-pied">
        <button type="button" disabled={passe.current.length === 0} onClick={() => {
          const de = passe.current.pop();
          dernier.current = { cle: '', quand: 0 };
          if (de) { setTexte(null); setR(de); }
        }}>{T.annuler}</button>
        <button type="button" disabled={total === 0} aria-pressed={avant} onClick={() => setAvant(!avant)}>{avant ? T.apres : T.avant}</button>
        <button type="button" disabled={total === 0} onClick={() => changer('tout', () => VIDE)}>{T.toutRemettre}</button>
        <button type="button" className="atelier-exporter" disabled={total === 0} onClick={() => void exporter()}>
          {total > 0 ? `${T.exporter} (${total})` : T.exporter}
        </button>
        {texte && (
          <>
            <p role="status">{texte.copie ? T.copie : T.aCopier}</p>
            <textarea ref={zone} readOnly rows={5} aria-label={T.exporter} value={texte.prompt} onFocus={(e) => e.target.select()} />
          </>
        )}
      </footer>
    </div>
    {vise}
    </>,
    document.body
  );
}
