"""LES SONS DES TUTOS DE BASSE : la meme boucle, une etape de plus a chaque fois.

Usage : python3 scripts/sons/basses.py [style]

Mika, le 25 decembre 2026 : des tutos dans la partie styles, pour les basses
propres a chaque style. Un tuto se lit et S'ENTEND : chaque etape a sa boucle
de deux mesures, et la page passe de l'une a l'autre sans arreter la lecture.

LES REGLAGES ECRITS DANS LA PAGE SONT CEUX DU SON. Ce script lit les notes et
les valeurs dans src/data/tutos-basse.json, le fichier que la page affiche :
changer 400 Hz en 500 la-bas change le texte et, au prochain passage ici, le
son. Il ecrit public/sons/tuto-basse-<style>-etape<n>.wav, la batterie seule
(-batterie.wav), et src/data/spectres-basse.json, les courbes MESUREES sur
ces fichiers, que la page dessine.

LA BOUCLE EST EXACTE. Deux mesures a 120 BPM font 4 secondes juste. Tout est
calcule en rond : la fin de la boucle connait son debut, les queues reviennent
a la mesure 1, et le navigateur peut la repeter sans clic. Pour cette raison
aussi, des WAV et pas des MP3, dont l'encodeur ajoute un silence en tete.

Il ne demande que numpy et ffmpeg.
"""
import json
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from outils import ecrire, frequence, lire  # noqa: E402

RACINE = Path(__file__).resolve().parents[2]
SONS = RACINE / 'public' / 'sons'
TUTOS = RACINE / 'src' / 'data' / 'tutos-basse.json'
SPECTRES = RACINE / 'src' / 'data' / 'spectres-basse.json'

TAUX = 44100
GRAVE = 22050  # une basse n'a rien d'utile au-dessus de 11 kHz

# La batterie de chaque tuto : le fichier, les pas d'une mesure, le niveau.
# Le kick est celui que la page dessine et que le sidechain ecoute.
BATTERIES = {
    'darkdisco': {
        'kick': ('tr808-kick', None, 0.62),
        'clap': ('tr808-clap', '----x-------x---', 0.2),
        'charley': ('tr808-hat', 'x-x-x---x-x-x---', 0.1),
        'ouvert': ('tr808-openhat', '------x-------x-', 0.085),
        'maracas': ('tr808-maracas', '.x.x.x.x.x.x.x.x', 0.05),
    },
}
NIVEAU = {'dessus': 0.2, 'sub': 0.3}


# ─── Les outils en rond ───────────────────────────────────────────────────


def filtre_rond(x, h):
    """Un filtre pose dans le domaine des frequences, sur une boucle."""
    f = np.fft.rfftfreq(len(x), 1 / TAUX)
    return np.fft.irfft(np.fft.rfft(x) * h(f), len(x))


def coupe_bas(fc):
    """Butterworth, 24 dB par octave, avec le dephasage d'un vrai filtre."""

    def h(f):
        s = 1j * np.maximum(f, 1e-9) / fc
        r = np.ones(len(f), complex)
        for q in (0.5412, 1.3066):
            r *= s**2 / (s**2 + s / q + 1)
        return r

    return h


def reechantillonner(x, taux):
    """D'une boucle a TAUX vers une boucle a `taux`, sans bord."""
    m = round(len(x) * taux / TAUX)
    s = np.fft.rfft(x)[: m // 2 + 1].copy()
    s[-max(1, m // 80) :] *= np.linspace(1, 0, max(1, m // 80))
    return np.fft.irfft(s, m) * m / len(x)


# ─── La synthese ──────────────────────────────────────────────────────────


def partition(notes, n, pas, glissement):
    """La frequence, l'enveloppe et la force a chaque echantillon."""
    freq = np.zeros(n)
    porte = np.zeros(n)
    force = np.zeros(n)
    depuis = np.full(n, 1e9)
    phase = np.zeros(n)
    for i, (debut, duree, midi, vel) in enumerate(notes):
        a = round(debut * pas * TAUX)
        b = min(n, round(notes[i + 1][0] * pas * TAUX)) if i + 1 < len(notes) else n
        t = np.arange(b - a) / TAUX
        hauteur = np.full(b - a, float(midi))
        avant = notes[i - 1][2]
        if glissement > 0 and avant != midi:
            hauteur += (avant - midi) * np.exp(-t / (glissement / 1000 / 3))
        f = frequence(hauteur)
        freq[a:b] = f
        # la phase repart a zero : la fin de la boucle rejoint son debut
        phase[a:b] = np.concatenate([[0.0], np.cumsum(f[:-1])]) / TAUX
        tenue = duree * pas
        porte[a:b] = np.minimum(1, t / 0.003) * np.where(t < tenue, 1, np.exp(-(t - tenue) / 0.006))
        # tout est eteint avant la note suivante
        fin = min(b - a, 90)
        porte[b - fin : b] *= np.linspace(1, 0, fin)
        force[a:b] = vel / 127
        depuis[a:b] = t
    return freq, phase, porte, force, depuis


def scie(freq, phase):
    """Une dent de scie additive : aucune harmonique au-dessus de 15 kHz."""
    y = np.zeros(len(phase))
    for k in range(1, int(15000 / freq.min()) + 1):
        y += np.sin(2 * np.pi * k * phase) / k * np.clip((15000 - k * freq) / 1000, 0, 1)
    return y * 2 / np.pi


def echelle(x, fc, k):
    """Un passe-bas en echelle, quatre poles, 24 dB par octave, resonance k
    (4 = il siffle seul). Deux tours : le second part de la fin du premier."""
    g = np.tan(np.pi * np.minimum(fc, 18000) / TAUX)
    gg = (g / (1 + g)).tolist()
    xs = x.tolist()
    s1 = s2 = s3 = s4 = 0.0
    y = []
    for tour in range(2):
        y = []
        for v, G in zip(xs, gg):
            r = 1 - G
            S = r * (G * G * G * s1 + G * G * s2 + G * s3 + s4)
            G4 = G * G * G * G
            u = v - k * (G4 * v + S) / (1 + k * G4)
            d = (u - s1) * G; o = d + s1; s1 = o + d
            d = (o - s2) * G; o = d + s2; s2 = o + d
            d = (o - s3) * G; o = d + s3; s3 = o + d
            d = (o - s4) * G; o = d + s4; s4 = o + d
            y.append(o)
    return np.array(y) * (1 + 0.5 * k)


def saturer(x, gain_db):
    """Une tangente hyperbolique, calculee a quatre fois la cadence."""
    n = len(x)
    s = np.fft.rfft(x)
    grand = np.zeros(2 * n + 1, complex)
    grand[: len(s)] = s
    haut = np.fft.irfft(grand, 4 * n) * 4
    crete = np.abs(haut).max()
    haut = np.tanh(haut / crete * 10 ** (gain_db / 20))
    return np.fft.irfft(np.fft.rfft(haut)[: n // 2 + 1], n) / 4


def chorus(x, dose):
    """Deux copies dont le retard ondule, une par cote, en sens contraire."""
    n = len(x)
    t = np.arange(n)
    voix = []
    for sens in (1, -1):
        # deux tours par boucle : l'ondulation aussi rejoint son debut
        retard = (0.011 + sens * 0.0025 * np.sin(2 * np.pi * 2 * t / n)) * TAUX
        voix.append(np.interp((t - retard) % n, np.arange(n + 1), np.append(x, x[0])))
    return np.stack([(x + dose / 100 * v) / np.sqrt(1 + (dose / 100) ** 2) for v in voix])


def plongeon(n, frappes, pas, r):
    """Le gain du sidechain : il tombe au kick et remonte en `retour` ms."""
    gain = np.zeros(n)
    att, ret = r['attaque'] / 1000 * TAUX, r['retour'] / 1000 * TAUX
    for p in frappes:
        a = round(p * pas * TAUX)
        t = np.arange(min(n - a, int(att + ret) + 1))
        forme = np.where(t < att, t / max(att, 1), 0.5 + 0.5 * np.cos(np.pi * np.clip((t - att) / ret, 0, 1)))
        gain[a : a + len(t)] = np.maximum(gain[a : a + len(t)], forme)
    return 10 ** (-r['reduction'] * gain / 20)


def efficace(x):
    return np.sqrt(np.mean(np.square(x)))


# ─── Une etape, puis le tuto ──────────────────────────────────────────────


def etape(tuto, rang, n, pas):
    """Le son de l'etape `rang` : les reglages de toutes celles d'avant."""
    r = {}
    for e in tuto['etapes'][: rang + 1]:
        for x in e['reglages']:
            if 'cle' in x:
                r[x['cle']] = x['valeur']
    notes = tuto['motifs'][tuto['etapes'][rang]['motif']]
    freq, phase, porte, force, depuis = partition(notes, n, pas, r.get('glissement', 0))
    x = scie(freq, phase)
    if 'coupure' in r:
        # l'enveloppe ouvre le filtre, en octaves, dosee par la velocite
        octaves = np.log2(r['sommet'] / r['coupure']) * force * np.exp(-depuis / (r['declin'] / 1000 / 3))
        x = echelle(x, r['coupure'] * 2**octaves, 4 * r['resonance'] / 100)
    x = x * porte * force
    if 'coupeBas' in r:
        x = filtre_rond(x, coupe_bas(r['coupeBas']))
    if 'saturation' in r:
        x = saturer(x, r['saturation'])
    # LE MEME NIVEAU A CHAQUE ETAPE pour la premiere piste : plus fort
    # sonnerait mieux sans rien apprendre.
    x = x / efficace(x) * NIVEAU['dessus'] * (0.7 if 'coupeBas' in r else 1)
    if 'chorus' in r:
        x = chorus(x, r['chorus'])
    if 'coupeBas' in r:
        s = np.sin(2 * np.pi * phase) * porte * np.sqrt(force)
        x = x + s / efficace(s) * NIVEAU['sub'] * 0.7
    if 'reduction' in r:
        x = x * plongeon(n, [i for i, c in enumerate(tuto['kick']) if c != '-'], pas, r)
    return x


def batterie(style, tuto, n, pas):
    tout, kick = np.zeros(n), np.zeros(n)
    for voix, (fichier, motif, niveau) in BATTERIES[style].items():
        son = lire(SONS / f'{fichier}.wav', TAUX)
        son = son / np.abs(son).max()
        for i in range(len(tuto['kick'])):
            c = (motif or tuto['kick'])[i % len(motif or tuto['kick'])]
            if c == '-':
                continue
            a = round(i * pas * TAUX)
            ou = (a + np.arange(len(son))) % n
            np.add.at(tout, ou, son * niveau * (0.45 if c == '.' else 1))
            if voix == 'kick':
                np.add.at(kick, ou, son * niveau)
    return tout, kick


BANDES = 30 * 2 ** (np.arange(0, 8 * 8 + 1) / 8)  # de 30 Hz a 7,7 kHz, huit par octave


def spectre(x):
    """L'energie par tiers d'octave glissant, en dB."""
    y = np.atleast_2d(x)
    p = sum(np.abs(np.fft.rfft(v)) ** 2 for v in y) / len(y) / y.shape[1] ** 2 * 2
    f = np.fft.rfftfreq(y.shape[1], 1 / TAUX)
    cumul = np.concatenate([[0], np.cumsum(p)])
    a, b = np.searchsorted(f, BANDES * 2 ** (-1 / 6)), np.searchsorted(f, BANDES * 2 ** (1 / 6))
    return 10 * np.log10(np.maximum(cumul[b] - cumul[a], 1e-12))


def main():
    tutos = json.loads(TUTOS.read_text())
    mesures = json.loads(SPECTRES.read_text()) if SPECTRES.exists() else {}
    for style in sys.argv[1:] or tutos:
        tuto = tutos[style]
        pas = 60 / tuto['bpm'] / 4
        n = round(len(tuto['kick']) * pas * TAUX)
        fond, kick = batterie(style, tuto, n, pas)
        sons = [etape(tuto, i, n, pas) for i in range(len(tuto['etapes']))]
        crete = max(np.abs(np.atleast_2d(s) + fond).max() for s in sons)
        plafond = 10 ** (-1 / 20) / crete
        ecrire(SONS / f'tuto-basse-{style}-batterie.wav', fond * plafond, TAUX)
        for i, s in enumerate(sons):
            y = np.stack([reechantillonner(v, GRAVE) for v in np.atleast_2d(s)]) * plafond
            ecrire(SONS / f'tuto-basse-{style}-etape{i + 1}.wav', y if len(y) > 1 else y[0], GRAVE)
        haut = max(spectre(s).max() for s in [kick, *sons])
        ronds = lambda x: [round(float(v), 1) for v in np.maximum(spectre(x) - haut, -60)]  # noqa: E731
        mesures[style] = {
            'hz': [round(float(f), 1) for f in BANDES],
            'kick': ronds(kick),
            'etapes': [ronds(s) for s in sons],
        }
        print(f'{style} : {len(sons)} etapes, {n / TAUX:.3f} s, plafond {20 * np.log10(plafond):+.1f} dB')
    SPECTRES.write_text(json.dumps(mesures, separators=(',', ':')) + '\n')


if __name__ == '__main__':
    main()
