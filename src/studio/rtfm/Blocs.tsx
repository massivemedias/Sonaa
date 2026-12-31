/* LES BLOCS D'UN GUIDE DU RTFM (ADR-154). Un bloc dit une seule chose, et tout
 * ce qui peut s'ecouter s'ecoute la ou on en parle.
 *
 * LES SONS SONT DES BANDES DU RUBAN, collees l'une a l'autre ; celle qui joue
 * grandit et montre l'onde qu'on entend. */

import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { langue, t } from '../../langue/langue.ts';
import { JouetArp } from './JouetArp.tsx';
import type { Bloc, Reglage, SonDuGuide } from './modele.ts';
import { cleDuPreset, dossierDuGuide } from './adresses.ts';
import { analyseur, avancee, basculerPreset, basculerTon, prendreLaMain, rendreLaMain, useSon } from './son.ts';

//ms comment : Settings of a plugin, by their name in the app's help
type Reglages = Readonly<Record<string, Reglage>>;

//ms comment : Kind of a block
type Sorte = Bloc['type'];
//ms comment : One kind of block
type BlocDe<S extends Sorte> = Extract<Bloc, { readonly type: S }>;

//ms comment : Address of a chapter
export type VersChapitre = (chapitre: string) => string;

//ms comment : The sound that plays, as a line
function Onde() {
  //ms comment : The drawing surface
  const toile = useRef<HTMLCanvasElement>(null);
  //ms comment : Draws at every picture
  useEffect(() => {
    const c = toile.current;
    const g = c?.getContext('2d');
    const a = analyseur();
    if (!c || !g || !a) return;
    const donnees = new Uint8Array(a.fftSize);
    const encre = getComputedStyle(c).color;
    let suite = 0;
    //ms comment : One picture
    const peindre = (): void => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const [l, h] = [c.clientWidth, c.clientHeight];
      if (c.width !== Math.round(l * dpr)) c.width = Math.round(l * dpr);
      if (c.height !== Math.round(h * dpr)) c.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, l, h);
      a.getByteTimeDomainData(donnees);
      /* l'onde part toujours d'une montee : sans ca elle danse */
      let de = 0;
      while (de < 900 && !((donnees[de] ?? 128) < 128 && (donnees[de + 1] ?? 128) >= 128)) de += 1;
      g.beginPath();
      for (let x = 0; x <= l; x += 1.5) {
        const v = ((donnees[de + Math.round((x / l) * 1000)] ?? 128) - 128) / 128;
        g.lineTo(x, h / 2 - Math.max(-0.96, Math.min(0.96, v * 1.6)) * (h / 2));
      }
      g.lineWidth = 2;
      g.strokeStyle = encre;
      g.stroke();
      g.fillStyle = encre;
      g.fillRect(0, h - 3, l * avancee(), 3);
      suite = requestAnimationFrame(peindre);
    };
    peindre();
    return () => cancelAnimationFrame(suite);
  }, []);
  return <canvas ref={toile} className="rtfm-onde" aria-hidden="true" />;
}

//ms comment : Triangle or square: play or stop
function Signe({ joue }: { readonly joue: boolean }) {
  return (
    <svg className="rtfm-signe" viewBox="0 0 24 24" aria-hidden="true">
      <path d={joue ? 'M5 5h14v14H5z' : 'M6 3.5v17L21 12z'} />
    </svg>
  );
}

//ms comment : A big play button, for one sound
export function GrandSon({ slug, son }: { readonly slug: string; readonly son: SonDuGuide }) {
  const s = useSon();
  const joue = s.id === son.id;
  return (
    <button type="button" className="stu-geste rtfm-grand-son" aria-pressed={joue} onClick={() => basculerTon(son.id, `${dossierDuGuide(slug)}sons/${son.id}.mp3`, 'vedette')}>
      <Signe joue={joue} />
      {joue ? t.rtfm.stop : son.nom}
    </button>
  );
}

//ms comment : A family of sounds, as bands of the ribbon
function Sons({ slug, bloc }: { readonly slug: string; readonly bloc: BlocDe<'sons'> }) {
  const s = useSon();
  return (
    <div className="rtfm-sons">
      <h3>{bloc.titre}</h3>
      <ul>
        {bloc.sons.map((x, i) => {
          /* le meme fichier peut servir a deux endroits : il ne s'allume que chez lui */
          const id = `${bloc.titre}/${x.id}`;
          const joue = s.id === id;
          return (
            <li key={x.id} style={{ '--n': i } as CSSProperties} data-bande={(i % 7) + 1}>
              <button type="button" aria-pressed={joue} onClick={() => basculerTon(id, `${dossierDuGuide(slug)}sons/${x.id}.mp3`, bloc.titre)}>
                <Signe joue={joue} />
                <strong>{x.nom}</strong>
                {joue && !s.charge ? <Onde /> : <i />}
                <span>{s.panne === id ? t.rtfm.panne : x.mot}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

//ms comment : Every preset, by family
function Presets({ slug, bloc }: { readonly slug: string; readonly bloc: BlocDe<'presets'> }) {
  const s = useSon();
  const file = useMemo(() => bloc.familles.flatMap((f) => f.sons).map((nom) => ({ id: cleDuPreset(nom), url: `${dossierDuGuide(slug)}sons/${cleDuPreset(nom)}.mp3` })), [slug, bloc]);
  return (
    <dl className="rtfm-presets">
      {bloc.familles.map((f, i) => (
        <div key={f.nom} data-bande={(i % 7) + 1}>
          <dt>
            {f.nom}
            <span>{f.mot}</span>
          </dt>
          <dd>
            {f.sons.map((nom) => {
              const id = cleDuPreset(nom);
              const joue = s.id === id;
              return (
                <button key={nom} type="button" aria-pressed={joue} onClick={() => basculerPreset(file, file.findIndex((x) => x.id === id))}>
                  <Signe joue={joue} />
                  {nom}
                  {joue && !s.charge && <Onde />}
                </button>
              );
            })}
          </dd>
        </div>
      ))}
    </dl>
  );
}

//ms comment : A film that plays only near the screen
function Film({ slug, bloc }: { readonly slug: string; readonly bloc: BlocDe<'film'> }) {
  //ms comment : The film
  const film = useRef<HTMLVideoElement>(null);
  const id = `film/${bloc.src}`;
  const sonore = useSon().id === id;
  const [largeur, hauteur] = bloc.mesure;
  const base = `${dossierDuGuide(slug)}films/${bloc.src}-${langue}`;
  //ms comment : Plays when it comes in, stops when it leaves
  useEffect(() => {
    const v = film.current;
    if (!v) return;
    const calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const guet = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) {
          if (!calme) void v.play().catch(() => undefined);
        } else {
          v.pause();
          if (!v.muted) rendreLaMain(id);
        }
      },
      { threshold: 0.25 }
    );
    guet.observe(v);
    return () => {
      guet.disconnect();
      rendreLaMain(id);
    };
  }, [id]);
  //ms comment : The sound belongs to one thing at a time
  useEffect(() => {
    if (film.current) film.current.muted = !sonore;
  }, [sonore]);
  //ms comment : Sound on or off
  const basculer = (): void => {
    const v = film.current;
    if (!v) return;
    if (sonore) {
      rendreLaMain(id);
      return;
    }
    prendreLaMain(id, () => {
      v.muted = true;
    });
    v.muted = false;
    v.currentTime = 0;
    void v.play().catch(() => undefined);
  };
  return (
    <figure className="rtfm-image rtfm-film">
      <div>
        <video ref={film} src={`${base}.mp4`} poster={`${base}.webp`} width={largeur} height={hauteur} muted loop playsInline preload="none" aria-label={bloc.alt} />
      </div>
      <button type="button" className="rtfm-lien" aria-pressed={sonore} onClick={basculer}>
        <Signe joue={sonore} />
        {sonore ? t.rtfm.sansSon : t.rtfm.avecSon}
      </button>
    </figure>
  );
}

//ms comment : A picture of the plugin
function Image({ slug, bloc }: { readonly slug: string; readonly bloc: BlocDe<'image'> }) {
  const [largeur, hauteur] = bloc.mesure;
  return (
    <figure className="rtfm-image">
      <div>
        <img src={`${dossierDuGuide(slug)}images/${bloc.src}-${langue}.webp`} alt={bloc.alt} width={largeur} height={hauteur} loading="lazy" decoding="async" />
      </div>
    </figure>
  );
}

//ms comment : The picture of the plugin, whose parts can be clicked
function Visite({ slug, bloc, vers }: { readonly slug: string; readonly bloc: BlocDe<'visite'>; readonly vers: VersChapitre }) {
  //ms comment : Part shown
  const [rang, setRang] = useState(0);
  const z = bloc.zones[rang] ?? bloc.zones[0];
  if (!z) return null;
  /* l'onglet Effets a une autre image : sa seule porte ramene au synthe */
  const effets = z.image === 'effets';
  return (
    <div className="rtfm-visite">
      <div className="rtfm-visite-noms" role="group">
        {bloc.zones.map((x, i) => (
          <button key={x.image} type="button" aria-pressed={i === rang} onClick={() => setRang(i)}>
            {x.nom}
          </button>
        ))}
      </div>
      <figure className="rtfm-image">
        <div>
          <div className="rtfm-visite-face" data-effets={effets ? '1' : undefined}>
            <img src={`${dossierDuGuide(slug)}images/${z.image}-${langue}.webp`} alt={`${z.nom}. ${z.texte}`} width={effets ? 2780 : 2200} height={672} decoding="async" />
            {(effets ? [{ x: bloc.zones[0]!, i: 0, place: [70, 0.6, 4.6, 6.2] as const }] : bloc.zones.map((x, i) => ({ x, i, place: x.place }))).map(({ x, i, place }) => (
              <button
                key={x.image}
                type="button"
                tabIndex={-1}
                aria-hidden="true"
                data-ici={i === rang ? '1' : undefined}
                style={{ left: `${place[0]}%`, top: `${place[1]}%`, width: `${place[2]}%`, height: `${place[3]}%` }}
                onClick={() => setRang(i)}
              />
            ))}
          </div>
        </div>
        <figcaption aria-live="polite">
          <strong>{z.nom}</strong> <span>{z.texte}</span> <a href={vers(z.chapitre)}>{t.rtfm.plus}</a>
        </figcaption>
      </figure>
    </div>
  );
}

//ms comment : The tutorial, as a staircase
function Tuto({ slug, bloc }: { readonly slug: string; readonly bloc: BlocDe<'tuto'> }) {
  const s = useSon();
  //ms comment : Step shown
  const [rang, setRang] = useState(0);
  const x = bloc.pas[rang];
  if (!x) return null;
  //ms comment : Goes to a step and plays it
  const aller = (i: number): void => {
    const y = bloc.pas[i];
    if (!y) return;
    setRang(i);
    basculerTon(y.son, `${dossierDuGuide(slug)}sons/${y.son}.mp3`, 'tuto');
  };
  return (
    <div className="rtfm-tuto">
      <ol className="rtfm-marches">
        {bloc.pas.map((y, i) => (
          <li key={y.son} style={{ '--n': i } as CSSProperties} data-bande={i + 1} data-monte={i <= rang ? '1' : undefined}>
            <button type="button" aria-pressed={s.id === y.son} aria-current={i === rang ? 'step' : undefined} aria-label={y.titre} onClick={() => aller(i)}>
              <Signe joue={s.id === y.son} />
              <span aria-hidden="true">{i + 1}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="rtfm-marche-mots" aria-live="polite">
        <p className="rtfm-petit">{t.rtfm.pasSur(rang + 1, bloc.pas.length)}</p>
        <h3>{x.titre}</h3>
        <p>{x.texte}</p>
        <p className="rtfm-regle">
          <strong>{t.rtfm.dansLApp}</strong> {x.regle}
        </p>
        <div className="rtfm-marche-gestes">
          <button type="button" className="stu-geste" aria-pressed={s.id === x.son} onClick={() => aller(rang)}>
            {s.id === x.son ? t.rtfm.stop : t.rtfm.jouer}
          </button>
          {rang > 0 && (
            <button type="button" className="rtfm-lien" onClick={() => aller(rang - 1)}>
              {t.rtfm.precedent}
            </button>
          )}
          {rang + 1 < bloc.pas.length && (
            <button type="button" className="rtfm-lien" onClick={() => aller(rang + 1)}>
              {t.rtfm.suivant}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

//ms comment : Text without accents or capitals, to search
export const plat = (s: string): string =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();

//ms comment : Every setting, with a search
function TousLesReglages({ bloc, reglages }: { readonly bloc: BlocDe<'reglages'>; readonly reglages: Reglages }) {
  //ms comment : Words typed
  const [mots, setMots] = useState('');
  const cherche = plat(mots.trim());
  const groupes = bloc.groupes
    .map((g) => ({
      nom: g.nom,
      lignes: g.ids.flatMap((id) => {
        const x = reglages[id];
        if (!x) return [];
        const choix = (x.choix ?? []).map((c) => ({ nom: c.nom, texte: c[langue] }));
        const [titre = '', texte = '', usage = ''] = x[langue];
        /* le nom d'abord : « res » ne doit pas trouver tout ce qui est « presque » */
        const la = plat([titre, ...choix.map((c) => c.nom)].join(' '));
        return !cherche || la.includes(cherche) || (cherche.length > 3 && plat(`${texte} ${usage}`).includes(cherche)) ? [{ id, titre, texte, usage, choix }] : [];
      }),
    }))
    .filter((g) => g.lignes.length > 0);
  return (
    <div className="rtfm-reglages">
      <label className="rtfm-recherche">
        <span>{t.rtfm.chercherReglage}</span>
        <input type="search" value={mots} onChange={(e) => setMots(e.target.value)} autoComplete="off" spellCheck={false} />
      </label>
      <div aria-live="polite">{groupes.length === 0 && <p>{t.rtfm.rienReglage}</p>}</div>
      {groupes.map((g, i) => (
        <details key={`${g.nom}${cherche ? '-cherche' : ''}`} open={Boolean(cherche) || i === 0}>
          <summary>
            {g.nom} <span>{g.lignes.length}</span>
          </summary>
          <dl>
            {g.lignes.map((l) => (
              <div key={l.id}>
                <dt>{l.titre}</dt>
                <dd>
                  <p>{l.texte}</p>
                  {l.usage && <p>{l.usage}</p>}
                  {l.choix.length > 0 && (
                    <ul>
                      {l.choix.map((c) => (
                        <li key={c.nom}>
                          <strong>{c.nom}</strong> {c.texte}
                        </li>
                      ))}
                    </ul>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </details>
      ))}
    </div>
  );
}

//ms comment : Shows a block
export function UnBloc({ slug, bloc, reglages, vers }: { readonly slug: string; readonly bloc: Bloc; readonly reglages: Reglages; readonly vers: VersChapitre }) {
  switch (bloc.type) {
    case 'texte':
      return (
        <div className="rtfm-texte">
          {bloc.p.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
      );
    case 'pas':
      return (
        <ol className="rtfm-etapes">
          {bloc.items.map(([quoi, comment], i) => (
            <li key={quoi} data-bande={i + 1}>
              <strong>{quoi}</strong>
              <span>{comment}</span>
            </li>
          ))}
        </ol>
      );
    case 'gestes':
      return (
        <dl className="rtfm-gestes">
          {bloc.items.map(([quoi, effet]) => (
            <div key={quoi}>
              <dt>{quoi}</dt>
              <dd>{effet}</dd>
            </div>
          ))}
        </dl>
      );
    case 'astuce':
      return <p className="rtfm-astuce">{bloc.texte}</p>;
    case 'image':
      return <Image slug={slug} bloc={bloc} />;
    case 'film':
      return <Film slug={slug} bloc={bloc} />;
    case 'sons':
      return <Sons slug={slug} bloc={bloc} />;
    case 'jouet':
      return <JouetArp />;
    case 'visite':
      return <Visite vers={vers} slug={slug} bloc={bloc} />;
    case 'tuto':
      return <Tuto slug={slug} bloc={bloc} />;
    case 'presets':
      return <Presets slug={slug} bloc={bloc} />;
    case 'reglages':
      return <TousLesReglages bloc={bloc} reglages={reglages} />;
    case 'cousins':
      return (
        <div className="rtfm-cousins">
          <dl>
            {bloc.items.map((c) => (
              <div key={c.nom}>
                <dt>{c.nom}</dt>
                <dd>
                  <strong>{t.rtfm.pareil}</strong> {c.pareil}
                </dd>
                <dd>
                  <strong>{t.rtfm.ici}</strong> {c.ici}
                </dd>
              </div>
            ))}
          </dl>
          <p className="rtfm-petit">{bloc.mention}</p>
        </div>
      );
    case 'questions':
      return (
        <div className="rtfm-questions">
          {bloc.items.map(([q, r]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{r}</p>
            </details>
          ))}
        </div>
      );
    case 'versions':
      return (
        <ol className="rtfm-versions">
          {bloc.items.map(([quand, numero, quoi]) => (
            <li key={numero}>
              <strong>{numero}</strong>
              <span>{quand}</span>
              <p>{quoi}</p>
            </li>
          ))}
        </ol>
      );
    case 'note':
      return (
        <aside className="rtfm-note">
          {bloc.p.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className="rtfm-signature">{bloc.signature}</p>
        </aside>
      );
  }
}
