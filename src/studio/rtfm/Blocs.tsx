/* LES BLOCS D'UN GUIDE DU RTFM (ADR-155). Un bloc dit une seule chose, et tout
 * ce qui peut s'ecouter s'ecoute la ou on en parle.
 *
 * ILS SONT POSES SUR L'AFFICHE de leur chapitre (Mika, 31 decembre 2026 :
 * « fais quelque chose comme la page d'accueil de Studio »), directement sur son
 * fond : ni boite, ni filet. La seule chose a cliquer est un son. L'image du
 * plugin (`Face`) va au pied de l'affiche, le reste au milieu. */

import { useEffect, useMemo, useRef } from 'react';
import { langue, t } from '../../langue/langue.ts';
import type { Bloc, Reglage, SonDuGuide } from './modele.ts';
import { cleDuPreset, dossierDuGuide } from './adresses.ts';
import { DisqueDuPas } from './Dessins.tsx';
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
        g.lineTo(x, (h - 4) / 2 - Math.max(-0.96, Math.min(0.96, v * 1.6)) * ((h - 4) / 2));
      }
      g.lineWidth = 1.25;
      g.strokeStyle = encre;
      g.stroke();
      g.fillStyle = encre;
      g.fillRect(0, h - 1, l * avancee(), 1);
      suite = requestAnimationFrame(peindre);
    };
    peindre();
    return () => cancelAnimationFrame(suite);
  }, []);
  return <canvas ref={toile} className="rtfm-onde" aria-hidden="true" />;
}

//ms comment : Triangle or square: play or stop
export function Signe({ joue }: { readonly joue: boolean }) {
  return (
    <svg className="rtfm-signe" viewBox="0 0 24 24" aria-hidden="true">
      <path d={joue ? 'M5 5h14v14H5z' : 'M6 3.5v17L21 12z'} />
    </svg>
  );
}

//ms comment : A play button for one sound: full on the home, only words in a guide
export function GrandSon({ slug, son, discret = false }: { readonly slug: string; readonly son: SonDuGuide; readonly discret?: boolean }) {
  const s = useSon();
  const joue = s.id === son.id;
  return (
    <button type="button" className={discret ? 'rtfm-lien' : 'stu-geste rtfm-grand-son'} aria-pressed={joue} onClick={() => basculerTon(son.id, `${dossierDuGuide(slug)}sons/${son.id}.mp3`, 'vedette')}>
      <Signe joue={joue} />
      {joue ? t.rtfm.stop : son.nom}
    </button>
  );
}

//ms comment : A family of sounds, one line each
function Sons({ slug, bloc }: { readonly slug: string; readonly bloc: BlocDe<'sons'> }) {
  const s = useSon();
  return (
    <div className="rtfm-sons">
      <h3>{bloc.titre}</h3>
      <ul>
        {bloc.sons.map((x) => {
          /* le meme fichier peut servir a deux endroits : il ne s'allume que chez lui */
          const id = `${bloc.titre}/${x.id}`;
          const joue = s.id === id;
          return (
            <li key={x.id}>
              <button type="button" aria-pressed={joue} onClick={() => basculerTon(id, `${dossierDuGuide(slug)}sons/${x.id}.mp3`, bloc.titre)}>
                <Signe joue={joue} />
                <strong>{x.nom}</strong>
                <span>{s.panne === id ? t.rtfm.panne : x.mot}</span>
                {joue && !s.charge && <Onde />}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

//ms comment : Every face of a plugin, each with a button for its own sound
function Faces({ slug, bloc }: { readonly slug: string; readonly bloc: BlocDe<'faces'> }) {
  const s = useSon();
  return (
    <ul className="rtfm-faces">
      {bloc.items.map((f) => {
        const id = `face/${f.son}`;
        const joue = s.id === id;
        return (
          <li key={f.src}>
            <img src={`${dossierDuGuide(slug)}images/${f.src}-${langue}.webp`} alt={f.nom} width={2480} height={672} loading="lazy" decoding="async" />
            <button type="button" aria-pressed={joue} onClick={() => basculerTon(id, `${dossierDuGuide(slug)}sons/${f.son}.mp3`, 'faces')}>
              <Signe joue={joue} />
              <strong>{f.nom}</strong>
              <span>{s.panne === id ? t.rtfm.panne : f.mot}</span>
              <em>{f.ecoute}</em>
              {joue && !s.charge && <Onde />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

//ms comment : Every preset, by family
function Presets({ slug, bloc }: { readonly slug: string; readonly bloc: BlocDe<'presets'> }) {
  const s = useSon();
  const file = useMemo(() => bloc.familles.flatMap((f) => f.sons.map((nom) => cleDuPreset(nom, f.cle))).map((id) => ({ id, url: `${dossierDuGuide(slug)}sons/${id}.mp3` })), [slug, bloc]);
  return (
    <dl className="rtfm-presets" data-large={bloc.familles.some((f) => f.cle) || undefined}>
      {bloc.familles.map((f) => (
        <div key={f.nom}>
          <dt>
            {f.nom}
            <span>{f.mot}</span>
          </dt>
          <dd>
            {f.sons.map((nom) => {
              const id = cleDuPreset(nom, f.cle);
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

//ms comment : A film: a still picture until someone asks to see and hear it
function Film({ slug, bloc }: { readonly slug: string; readonly bloc: BlocDe<'film'> }) {
  //ms comment : The film
  const film = useRef<HTMLVideoElement>(null);
  const id = `film/${bloc.src}`;
  const joue = useSon().id === id;
  const [largeur, hauteur] = bloc.mesure;
  const base = `${dossierDuGuide(slug)}films/${bloc.src}-${langue}`;
  //ms comment : Stops when it leaves the screen
  useEffect(() => {
    const v = film.current;
    if (!v) return;
    const guet = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) rendreLaMain(id);
    });
    guet.observe(v);
    return () => {
      guet.disconnect();
      rendreLaMain(id);
    };
  }, [id]);
  //ms comment : Stops when another sound starts
  useEffect(() => {
    if (!joue) film.current?.pause();
  }, [joue]);
  //ms comment : Plays from the start, or stops
  const basculer = (): void => {
    const v = film.current;
    if (!v) return;
    if (joue) {
      rendreLaMain(id);
      return;
    }
    prendreLaMain(id, () => v.pause());
    v.currentTime = 0;
    v.play().catch(() => rendreLaMain(id));
  };
  return (
    <figure className="aff-face rtfm-face">
      <button type="button" className="rtfm-voir" aria-pressed={joue} onClick={basculer}>
        <Signe joue={joue} />
        {joue ? t.rtfm.stop : t.rtfm.avecSon}
      </button>
      <div>
        <video ref={film} src={`${base}.mp4`} poster={`${base}.webp`} width={largeur} height={hauteur} loop playsInline preload="none" aria-label={bloc.alt} />
      </div>
    </figure>
  );
}

//ms comment : A picture of the plugin
function Image({ slug, bloc }: { readonly slug: string; readonly bloc: BlocDe<'image'> }) {
  const [largeur, hauteur] = bloc.mesure;
  return (
    <figure className="aff-face rtfm-face">
      <div>
        <img src={`${dossierDuGuide(slug)}images/${bloc.src}-${langue}.webp`} alt={bloc.alt} width={largeur} height={hauteur} loading="lazy" decoding="async" />
      </div>
    </figure>
  );
}

//ms comment : The picture of the plugin, its parts numbered
function Planche({ slug, bloc }: { readonly slug: string; readonly bloc: BlocDe<'visite'> }) {
  const [largeur, hauteur] = bloc.mesure;
  return (
    <figure className="aff-face rtfm-face rtfm-planche">
      <div>
        <img src={`${dossierDuGuide(slug)}images/${bloc.src}-${langue}.webp`} alt={bloc.alt} width={largeur} height={hauteur} loading="lazy" decoding="async" />
        {bloc.zones.map((z, i) => (
          <span key={z.nom} aria-hidden="true" style={{ left: `${z.repere[0]}%`, top: `${z.repere[1]}%` }}>
            {i + 1}
          </span>
        ))}
      </div>
    </figure>
  );
}

//ms comment : What each number of the picture is
function Legende({ bloc, vers }: { readonly bloc: BlocDe<'visite'>; readonly vers: VersChapitre }) {
  return (
    <ol className="rtfm-legende">
      {bloc.zones.map((z) => (
        <li key={z.nom}>
          <a href={vers(z.chapitre)}>{z.nom}</a>
          <p>{z.texte}</p>
        </li>
      ))}
    </ol>
  );
}

//ms comment : The picture or the film at the foot of a poster
export function Face({ slug, blocs }: { readonly slug: string; readonly blocs: readonly Bloc[] }) {
  for (const bloc of blocs) {
    if (bloc.type === 'image') return <Image slug={slug} bloc={bloc} />;
    if (bloc.type === 'film') return <Film slug={slug} bloc={bloc} />;
    if (bloc.type === 'visite') return <Planche slug={slug} bloc={bloc} />;
  }
  return null;
}

//ms comment : The tutorial: each step can be heard, then done in the app
function Tuto({ slug, bloc }: { readonly slug: string; readonly bloc: BlocDe<'tuto'> }) {
  const s = useSon();
  return (
    <ol className="rtfm-tuto">
      {bloc.pas.map((x, i) => {
        const joue = s.id === x.son;
        return (
          <li key={x.son}>
            <DisqueDuPas n={i + 1} />
            <button type="button" aria-pressed={joue} onClick={() => basculerTon(x.son, `${dossierDuGuide(slug)}sons/${x.son}.mp3`, 'tuto')}>
              <Signe joue={joue} />
              <strong>{x.titre}</strong>
            </button>
            <div>
              <p>{s.panne === x.son ? t.rtfm.panne : x.texte}</p>
              <p>
                <strong>{t.rtfm.dansLApp}</strong> {x.regle}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

//ms comment : Every setting, one group at a time
function TousLesReglages({ bloc, reglages }: { readonly bloc: BlocDe<'reglages'>; readonly reglages: Reglages }) {
  return (
    <div className="rtfm-reglages">
      {bloc.groupes.map((g) => (
        <details key={g.nom}>
          <summary>
            {g.nom} <span>{g.ids.length}</span>
          </summary>
          <dl>
            {g.ids.map((id) => {
              const x = reglages[id];
              if (!x) return null;
              const [titre, ...textes] = x[langue];
              return (
                <div key={id}>
                  <dt>{titre}</dt>
                  <dd>
                    {textes.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                    {x.choix && (
                      <ul>
                        {x.choix.map((c) => (
                          <li key={c.nom}>
                            <strong>{langue === 'en' ? (c.nomEn ?? c.nom) : c.nom}</strong> {c[langue]}
                          </li>
                        ))}
                      </ul>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </details>
      ))}
    </div>
  );
}

//ms comment : One thing to do: its steps and its sounds, with the real screen beside them
function Comment({ slug, bloc }: { readonly slug: string; readonly bloc: BlocDe<'comment'> }) {
  return (
    <article className="rtfm-comment">
      <div>
        <h3>{bloc.titre}</h3>
        {bloc.pas.length > 0 && (
          <ol>
            {bloc.pas.map(([quoi, comment]) => (
              <li key={quoi}>
                <strong>{quoi}</strong> {comment}
              </li>
            ))}
          </ol>
        )}
        {bloc.sons.length > 0 && <Sons slug={slug} bloc={{ type: 'sons', titre: '', sons: bloc.sons }} />}
      </div>
      <img src={`${dossierDuGuide(slug)}images/${bloc.src}-${langue}.webp`} width={bloc.mesure[0]} height={bloc.mesure[1]} loading="lazy" alt={bloc.alt} />
    </article>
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
          {bloc.items.map(([quoi, comment]) => (
            <li key={quoi}>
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
    case 'comment':
      return <Comment slug={slug} bloc={bloc} />;
    /* au pied de l'affiche : Face */
    case 'image':
    case 'film':
      return null;
    case 'faces':
      return <Faces slug={slug} bloc={bloc} />;
    case 'sons':
      return <Sons slug={slug} bloc={bloc} />;
    case 'visite':
      return <Legende vers={vers} bloc={bloc} />;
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
        <dl className="rtfm-questions">
          {bloc.items.map(([q, r]) => (
            <div key={q}>
              <dt>{q}</dt>
              <dd>{r}</dd>
            </div>
          ))}
        </dl>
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
