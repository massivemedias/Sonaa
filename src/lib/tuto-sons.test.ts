import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ENSEMBLE, STYLES_AVEC_TUTO, fichiersDe, hertz, melangeDe, nomDeNote, rangees, type MesuresDuStyle, type Note, type TutoDeStyle, type Vue } from './tuto-sons.ts';

//ms comment : Reads a data file
const lire = <T>(chemin: string): T => JSON.parse(readFileSync(chemin, 'utf8')) as T;
//ms comment : Styles that have a tutorial
const styles = readdirSync('src/data/tutos').map((f) => f.replace('.json', ''));
//ms comment : Every tutorial with its measures
const tous = styles.map((id) => [id, lire<TutoDeStyle>(`src/data/tutos/${id}.json`), lire<MesuresDuStyle>(`src/data/tutos-mesures/${id}.json`)] as const);
//ms comment : Styles of the atlas
const genres = new Set(lire<{ genres: { id: string }[] }>('src/data/corpus.json').genres.map((g) => g.id));

describe.each(tous)('le tuto des sons de %s', (id, tuto, mesures) => {
  it('porte l’identifiant d’un style du site, et son bouton existe', () => {
    expect(genres).toContain(id);
    expect(STYLES_AVEC_TUTO).toContain(id);
  });

  it('commence par le kick, et chaque etape a son motif, son fichier et sa courbe', () => {
    expect(tuto.sons[0]?.machine).toBe('kick');
    expect(Object.keys(mesures.sons)).toEqual(tuto.sons.map((s) => s.id));
    tuto.sons.forEach((s, rang) => {
      const m = mesures.sons[s.id];
      expect(m?.etapes).toHaveLength(s.etapes.length);
      expect(m?.reste === null).toBe(rang === 0);
      for (const courbe of [...(m?.reste ? [m.reste] : []), ...(m?.etapes ?? [])]) expect(courbe).toHaveLength(mesures.hz.length);
      for (const e of s.etapes) expect(s.motifs[e.motif]).toBeDefined();
      for (const f of fichiersDe(tuto, s.id)) expect(existsSync(`public/sons/tutos/${id}/${f}.mp3`)).toBe(true);
    });
  });

  it('ne laisse aucun fichier de trop', () => {
    const attendus = tuto.sons.flatMap((s) => fichiersDe(tuto, s.id)).map((f) => `${f}.mp3`);
    expect(readdirSync(`public/sons/tutos/${id}`).sort()).toEqual([...attendus].sort());
  });

  it('les notes tiennent dans la boucle, et une voix seule n’en joue qu’une a la fois', () => {
    expect(tuto.pas % 16).toBe(0);
    for (const s of tuto.sons)
      for (const motif of Object.values(s.motifs)) {
        for (const r of rangees(motif, tuto.pas)) for (const f of r.frappes) expect(f.debut + f.duree).toBeLessThanOrEqual(tuto.pas);
        if (s.machine !== 'basse' && s.machine !== 'lead') continue;
        (motif as readonly Note[]).forEach(([debut, duree], i, notes) => expect(debut + duree).toBeLessThanOrEqual(notes[i + 1]?.[0] ?? tuto.pas));
      }
  });

  it('les hauteurs ecrites dans le texte de la basse sont celles de la partition', () => {
    for (const s of tuto.sons.filter((x) => x.machine === 'basse')) {
      const ecrites = (s.etapes[0]?.reglages ?? []).flatMap((r) => (typeof r.valeur === 'number' || !r.valeur.fr.startsWith('MIDI') ? [] : [[r.nom, r.valeur.fr] as const]));
      const jouees = [...new Set(Object.values(s.motifs).flatMap((m) => (m as readonly Note[]).map((n) => n[2])))];
      expect(ecrites).toHaveLength(jouees.length);
      for (const [nom, valeur] of ecrites) {
        const midi = Number(/MIDI (\d+)/.exec(valeur)?.[1]);
        expect(jouees).toContain(midi);
        expect(valeur).toBe(`MIDI ${midi}, ${hertz(midi)} Hz`);
        expect(nom.fr.toLowerCase()).toBe(nomDeNote(midi, 'fr'));
        expect(nom.en).toBe(nomDeNote(midi, 'en'));
      }
    }
  });

  it('un son joue avec ceux d’avant, seul, ou dans l’ensemble', () => {
    const [kick, second] = tuto.sons;
    if (!kick || !second) throw new Error('deux sons au moins');
    const vue: Vue = { son: second.id, etapes: { [second.id]: 1 }, avecLeReste: true, muets: [] };
    expect([...melangeDe(tuto, mesures, vue).keys()]).toEqual([`${kick.id}-${kick.etapes.length}`, `${second.id}-2`]);
    expect([...melangeDe(tuto, mesures, { ...vue, avecLeReste: false })]).toEqual([[`${second.id}-2`, mesures.sons[second.id]?.seul]]);
    expect(melangeDe(tuto, mesures, { ...vue, son: ENSEMBLE }).size).toBe(tuto.sons.length);
    expect([...melangeDe(tuto, mesures, { ...vue, son: ENSEMBLE, muets: [kick.id] }).keys()]).not.toContain(`${kick.id}-${kick.etapes.length}`);
  });

  it('aucun texte ne manque dans une langue', () => {
    const trous: string[] = [];
    //ms comment : Checks that every text is in both languages
    const voir = (x: unknown, ou: string): void => {
      if (typeof x !== 'object' || x === null) return;
      if ('fr' in x || 'en' in x) {
        const { fr, en } = x as { fr?: string; en?: string };
        if (!fr || !en) trous.push(ou);
        return;
      }
      for (const [k, v] of Object.entries(x)) voir(v, `${ou}.${k}`);
    };
    voir(tuto, id);
    for (const r of tuto.sons.flatMap((s) => s.etapes.flatMap((e) => e.reglages))) if (typeof r.valeur === 'string') trous.push(r.nom.fr);
    expect(trous).toEqual([]);
  });
});

describe('une grille de batterie', () => {
  it('se repete jusqu’au bout de la boucle, et un tiret est un silence', () => {
    const [r] = rangees([{ voix: 'kick', nom: { fr: 'Kick', en: 'Kick' }, grille: '9---' }], 32);
    expect(r?.frappes.map((f) => f.debut)).toEqual([0, 4, 8, 12, 16, 20, 24, 28]);
  });
  it('des notes se rangent de la plus aigue a la plus grave', () => {
    expect(rangees([[0, 1, 62, 100], [2, 1, 69, 100], [4, 1, 62, 80]], 16, 'fr').map((r) => [r.nom, r.hz, r.frappes.length])).toEqual([['la', 440, 1], ['ré', 294, 2]]);
  });
});
