"""LES SONS DES TUTOS DE STYLE : la meme boucle, une etape de plus a chaque fois.

Usage : python3 scripts/sons/tutos.py [style ...]

Mika, le 25 decembre 2026 : des tutos dans la partie styles, d'abord pour les
basses, puis « tous les sons en fait ». Un tuto se lit et S'ENTEND : chaque
son du style (kick, batterie, basse, sequence, nappe, lead) se monte en
quelques etapes, chaque etape a sa boucle, et la page passe de l'une a l'autre
sans arreter la lecture.

LES REGLAGES ECRITS DANS LA PAGE SONT CEUX DU SON. Ce script lit les notes et
les valeurs dans src/data/tutos/<style>.json, le fichier que la page affiche :
changer 400 Hz en 500 la-bas change le texte et, au prochain passage ici, le
son. Il ecrit public/sons/tutos/<style>/<son>-<n>.mp3, et
src/data/tutos-mesures/<style>.json, les courbes MESUREES sur ces sons.

LA BOUCLE EST EXACTE, MEME EN MP3. Tout est calcule en rond : la fin de la
boucle connait son debut, les echos et les queues reviennent a la mesure 1.
L'encodeur MP3 ajoute un silence en tete dont la longueur varie ; on ecrit donc
la boucle avec un bout d'elle-meme avant et apres (BORD_DE_BOUCLE), et le navigateur
repete une fenetre d'exactement deux mesures au milieu. Un son periodique se
repete sans clic d'ou qu'on parte.

Il ne demande que numpy et ffmpeg.
"""
import json
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor
from functools import lru_cache
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
from outils import frequence, lire  # noqa: E402

RACINE = Path(__file__).resolve().parents[2]
SONS = RACINE / 'public' / 'sons'
TUTOS = RACINE / 'src' / 'data' / 'tutos'
MESURES = RACINE / 'src' / 'data' / 'tutos-mesures'

TAUX = 44100
BORD_DE_BOUCLE = 0.25  # la meme valeur que dans src/lib/tuto-sons.ts

# LE NIVEAU DE CHAQUE SON DANS L'ENSEMBLE, en intensite percue (dB). Le kick et
# la batterie gardent leurs cretes : ce sont eux qui donnent l'echelle.
NIVEAU = {'basse': -14.5, 'sequence': -23.5, 'nappe': -23.0, 'lead': -21.0}
SUB = 0.18
KICK = 0.62
SEUL = -16.0  # un son ecoute seul remonte a ce niveau


# ─── Les outils en rond ───────────────────────────────────────────────────


def filtre_rond(x, h):
    """Un filtre pose dans le domaine des frequences, sur une boucle."""
    n = x.shape[-1]
    return np.fft.irfft(np.fft.rfft(x) * h(np.fft.rfftfreq(n, 1 / TAUX)), n)


def coupe_bas(fc, ordre=4):
    """Butterworth, 12 ou 24 dB par octave, avec le dephasage d'un vrai filtre."""

    def h(f):
        s = 1j * np.maximum(f, 1e-9) / fc
        r = np.ones(len(f), complex)
        for q in (0.5412, 1.3066) if ordre == 4 else (0.7071,):
            r *= s**2 / (s**2 + s / q + 1)
        return r

    return h


def coupe_bas_resonant(fc, resonance):
    """Le coupe-bas qui siffle un peu : deux poles, resonance en pour cent."""

    def h(f):
        s = 1j * np.maximum(f, 1e-9) / fc
        return s**2 / (s**2 + s / (0.7 + 4 * resonance / 100) + 1)

    return h


def plateau_aigu(fc, db):
    def h(f):
        return 10 ** (db / 20 * 1 / (1 + (fc / np.maximum(f, 1e-9)) ** 4))

    return h


def en_rond(morceau, debut, n):
    """Pose un son dans la boucle ; ce qui depasse revient au debut."""
    x = np.zeros(n)
    np.add.at(x, (debut + np.arange(len(morceau))) % n, morceau)
    return x


def efficace(x):
    return np.sqrt(np.mean(np.square(x)))


def intensite(x):
    """L'intensite percue d'une boucle, en LUFS (BS.1770, sans seuil)."""
    y = np.atleast_2d(x)
    f = np.fft.rfftfreq(y.shape[1], 1 / TAUX)
    s = 1j * np.maximum(f, 1e-6)
    a = s / 38.13547
    b = s / 1681.974
    vh, vb = 10 ** (3.99984 / 20), 10 ** (3.99984 / 20 * 0.4996667)
    k = a**2 / (a**2 + a / 0.5003270 + 1) * (vh * b**2 + vb * b / 0.7071752 + 1) / (b**2 + b / 0.7071752 + 1)
    p = sum(np.sum(np.abs(np.fft.rfft(v) * k) ** 2) for v in y) * 2 / y.shape[1] ** 2
    # une piste mono sort des deux enceintes
    return -0.691 + 10 * np.log10(max(p * (2 if len(y) == 1 else 1), 1e-12))


def au_niveau(x, lufs):
    return x * 10 ** ((lufs - intensite(x)) / 20)


def stereo(x):
    return x if x.ndim == 2 else np.stack([x, x])


# ─── Les effets ───────────────────────────────────────────────────────────


def saturer(x, gain_db):
    """Une tangente hyperbolique, calculee a quatre fois la cadence."""
    if x.ndim == 2:
        return np.stack([saturer(v, gain_db) for v in x])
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


def delay(x, secondes, retour, dose):
    """Un echo qui passe d'un cote a l'autre, plus sombre a chaque tour. Calcule
    en regime etabli : la boucle tourne deja depuis toujours."""
    y = stereo(x)
    n = y.shape[1]
    f = np.fft.rfftfreq(n, 1 / TAUX)
    z = np.exp(-2j * np.pi * f * secondes)
    g = retour / 100 / np.sqrt(1 + (f / 4500) ** 2)
    entree = np.fft.rfft(y.mean(0)) * coupe_bas(300, 2)(f)
    boucle = 1 - (g * z) ** 2
    gauche, droite = entree * z / boucle, entree * g * z**2 / boucle
    return y + dose / 100 * np.stack([np.fft.irfft(gauche, n), np.fft.irfft(droite, n)])


@lru_cache(maxsize=8)
def salle(secondes):
    """La reponse d'une salle : un bruit qui s'eteint, l'aigu avant le grave."""
    n = int((secondes * 1.15 + 0.05) * TAUX)
    t = np.arange(n) / TAUX
    f = np.fft.rfftfreq(n, 1 / TAUX)
    bords = [0, 250, 500, 1000, 2000, 4000, 8000, 23000]
    duree = [1.05, 1.0, 1.0, 0.9, 0.72, 0.5, 0.3]
    rng = np.random.default_rng(132)
    cotes = []
    for _ in range(2):
        bruit = np.fft.rfft(rng.standard_normal(n))
        y = np.zeros(n)
        for a, b, d in zip(bords, bords[1:], duree):
            bande = np.clip((f - a * 0.84) / max(a * 0.32, 1), 0, 1) * np.clip((b * 1.16 - f) / (b * 0.32), 0, 1)
            y += np.fft.irfft(bruit * bande, n) * 10 ** (-3 * t / (secondes * d))
        # la salle met un instant a se remplir : l'attaque du son reste devant
        y *= 1 - np.exp(-np.maximum(t - 0.012, 0) / 0.02)
        cotes.append(y / np.sqrt(np.sum(y**2)))
    return np.stack(cotes)


def reverberation(x, secondes, dose, grave=300):
    y = stereo(x)
    n = y.shape[1]
    ir = np.stack([en_rond(v, 0, n) for v in salle(secondes)])
    f = np.fft.rfftfreq(n, 1 / TAUX)
    entree = np.fft.rfft(y.mean(0)) * coupe_bas(grave, 2)(f)
    return y + dose / 100 * np.fft.irfft(entree * np.fft.rfft(ir), n)


def plongeon(n, frappes, pas, r):
    """Le gain du sidechain : il tombe au kick et remonte en `plongeRetour` ms."""
    gain = np.zeros(n)
    att, ret = r['plongeAttaque'] / 1000 * TAUX, r['plongeRetour'] / 1000 * TAUX
    for p in frappes:
        a = round(p * pas * TAUX)
        t = np.arange(min(n - a, int(att + ret) + 1))
        forme = np.where(t < att, t / max(att, 1), 0.5 + 0.5 * np.cos(np.pi * np.clip((t - att) / ret, 0, 1)))
        gain[a : a + len(t)] = np.maximum(gain[a : a + len(t)], forme)
    return 10 ** (-r['reduction'] * gain / 20)


def instant(debut, pas, r):
    """Le moment d'un pas, en secondes. Le swing retarde une double croche sur
    deux : a 50 % elle est droite, a 66 % c'est un triolet."""
    retard = 2 * r.get('swing', 50) / 100 - 1 if int(debut) % 2 else 0
    return (debut + retard) * pas


# ─── La synthese d'une voix seule ─────────────────────────────────────────


def partition(notes, n, pas, r):
    """La frequence, l'enveloppe et la force a chaque echantillon."""
    freq, phase, porte, force = np.zeros(n), np.zeros(n), np.zeros(n), np.zeros(n)
    depuis = np.full(n, 1e9)
    glissement = r.get('glissement', 0)
    tour = [*notes, [notes[0][0] + n / TAUX / pas, *notes[0][1:]]]
    for i, (debut, duree, midi, vel) in enumerate(notes):
        a, b = round(instant(debut, pas, r) * TAUX), round(instant(tour[i + 1][0], pas, r) * TAUX)
        ou = np.arange(a, b) % n
        t = np.arange(b - a) / TAUX
        hauteur = np.full(b - a, float(midi))
        avant = notes[i - 1][2]
        if glissement > 0 and avant != midi:
            hauteur += (avant - midi) * np.exp(-t / (glissement / 1000 / 3))
        if 'vibrato' in r:
            entree = np.clip((t - r['vibratoApres'] / 1000) / 0.25, 0, 1)
            hauteur += r['vibratoCents'] / 100 * entree * np.sin(2 * np.pi * r['vibrato'] * t)
        f = frequence(hauteur)
        freq[ou] = f
        # la phase repart a zero : la fin de la boucle rejoint son debut
        phase[ou] = np.concatenate([[0.0], np.cumsum(f[:-1])]) / TAUX
        tenue = duree * pas
        p = np.minimum(1, t / 0.003) * np.where(t < tenue, 1, np.exp(-(t - tenue) / 0.006))
        # tout est eteint avant la note suivante
        fin = min(b - a, 90)
        p[-fin:] *= np.linspace(1, 0, fin)
        porte[ou], force[ou], depuis[ou] = p, vel / 127, t
    return freq, phase, porte, force, depuis


def scie(freq, phase):
    """Une dent de scie additive : aucune harmonique au-dessus de 15 kHz."""
    y = np.zeros(len(phase))
    for k in range(1, int(15000 / freq[freq > 0].min()) + 1):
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
    for _ in range(2):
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


def ouverture(r, force, depuis):
    """La coupure du filtre : l'enveloppe l'ouvre, dosee par la velocite."""
    if 'sommet' not in r:
        return np.full(len(depuis), float(r['coupure']))
    octaves = np.log2(r['sommet'] / r['coupure']) * force * np.exp(-depuis / (r['declinFiltre'] / 1000 / 3))
    return r['coupure'] * 2**octaves


# ─── La synthese a plusieurs voix ─────────────────────────────────────────


def polyphonie(notes, n, pas, r, onde):
    """Chaque note est une somme d'harmoniques, et le filtre pese sur chacune a
    chaque instant : ni repliement, ni voix volee, et les queues se croisent."""
    tout = np.zeros(n)
    boucle = np.arange(n) / n
    cents = r.get('desaccord', 0)
    for debut, duree, midi, vel in notes:
        tenue = duree * pas
        relache = r.get('relache', 12) / 1000 / 3
        long = int((tenue + relache * 7) * TAUX)
        t = np.arange(long) / TAUX
        a = round(instant(debut, pas, r) * TAUX)
        enveloppe = np.minimum(1, t / max(r.get('attaque', 3) / 1000, 1e-4))
        if 'declin' in r:
            enveloppe = enveloppe * np.exp(-t / (r['declin'] / 1000 / 3))
        enveloppe = enveloppe * np.exp(-np.maximum(t - tenue, 0) / relache) * vel / 127
        enveloppe[-200:] *= np.linspace(1, 0, 200)
        fc = None
        if 'coupure' in r:
            fc = ouverture(r, vel / 127, t)
            if 'balayage' in r:
                fc = fc * 2 ** (r['balayage'] * -np.cos(2 * np.pi * boucle[(a + np.arange(long)) % n]))
            k = 4 * r.get('resonance', 0) / 100
        for ecart in (-cents / 2, cents / 2) if cents else (0,):
            f = float(frequence(midi + ecart / 100))
            y = np.zeros(long)
            # une phase de depart propre a chaque voix : pas de pointe a l'attaque
            depart = (midi * 0.37 + ecart * 0.11) % 1
            for h in range(1, int(15000 / f) + 1):
                if onde == 'carree' and h % 2 == 0:
                    continue
                v = np.sin(2 * np.pi * h * (f * t + depart)) / h * min(1, (15000 - h * f) / 1000)
                if fc is not None:
                    w = h * f / fc
                    w2 = w * w
                    v = v * (1 + 0.5 * k) / np.sqrt((1 - 6 * w2 + w2 * w2 + k) ** 2 + 16 * w2 * (1 - w2) ** 2)
                y += v
            np.add.at(tout, (a + np.arange(long)) % n, y * enveloppe)
    return tout


# ─── Les machines ─────────────────────────────────────────────────────────


def machine_kick(pistes, r, ctx):
    """Une sinusoide qui tombe, un clic devant, un peu de saturation."""
    n, pas = ctx['n'], ctx['pas']
    long = int(min(1.2, r['declin'] / 1000 * 2.4) * TAUX)
    t = np.arange(long) / TAUX
    f = np.full(long, float(r['hauteur']))
    if 'depart' in r:
        f = r['hauteur'] * (r['depart'] / r['hauteur']) ** np.exp(-t / (r['chute'] / 1000 / 3))
    y = np.sin(2 * np.pi * np.concatenate([[0], np.cumsum(f[:-1])]) / TAUX)
    y *= np.exp(-t / (r['declin'] / 1000 / 3)) * np.minimum(1, t / 0.0008)
    y[-400:] *= np.linspace(1, 0, 400)
    if 'clic' in r:
        bruit = np.random.default_rng(7).standard_normal(long) * np.exp(-t / (r['clicDuree'] / 1000 / 3))
        bruit = filtre_rond(bruit, coupe_bas(r['clicGrave'], 2))
        y += bruit / np.abs(bruit).max() * r['clic'] / 100
    if 'saturation' in r:
        y = saturer(np.concatenate([y, np.zeros(2000)]), r['saturation'])
    y = y / np.abs(y).max() * KICK
    return sum(en_rond(y, round(debut * pas * TAUX), n) for debut, _ in pistes[0]['notes'])


# LES COUPS : le fichier, le niveau, la place, l'accord en demi-tons, et s'il va
# dans la salle. TR-808, TR-909, LinnDrum et petits bois, voir public/sons/SOURCES.txt.
COUPS = {
    'clap': ('tr808-clap', 0.26, 0, 0, True),
    'caisse': ('tr808-snare', 0.26, 0, 0, True),
    'charley': ('tr808-hat', 0.16, 0.15, 0, False),
    'ouvert': ('tr808-openhat', 0.13, 0.15, 0, False),
    'shaker': ('tr808-maracas', 0.1, -0.3, 0, False),
    'rim': ('tr808-rim', 0.16, -0.2, 0, True),
    'tomAigu': ('tr808-tom', 0.25, -0.45, 5, True),
    'tomMedium': ('tr808-tom', 0.26, 0.1, 0, True),
    'tomGrave': ('tr808-tom', 0.27, 0.5, -5, True),
    'cloche': ('tr808-cowbell', 0.09, -0.35, 0, False),
    'caisseLinn': ('lm2-snare', 0.36, 0, 0, True),
    'charleyLinn': ('lm2-hat', 0.14, 0.2, 0, False),
    'ouvertLinn': ('lm2-openhat', 0.13, 0.2, 0, False),
    'tambourin': ('lm2-tamb', 0.11, -0.25, 0, False),
    'rim909': ('tr909-rim', 0.28, 0.05, 0, True),
    'charley909': ('tr909-hat', 0.15, 0.2, 0, False),
    'tomBas': ('tr808-tom', 0.2, -0.15, -5, True),
    'clic': ('clic', 0.22, 0.4, 0, False),
    'bois': ('vcsl-woodblock', 0.2, -0.5, 0, True),
}


@lru_cache(maxsize=32)
def frappe(fichier, demi_tons):
    son = lire(SONS / f'{fichier}.wav', TAUX)
    son = son / np.abs(son).max()
    if demi_tons:
        pas = 2 ** (demi_tons / 12)
        son = np.interp(np.arange(0, len(son) - 1, pas), np.arange(len(son)), son)
    return son


def machine_batterie(pistes, r, ctx):
    n, pas = ctx['n'], ctx['pas']
    sec, salle_ = np.zeros((2, n)), np.zeros((2, n))
    for p in pistes:
        fichier, niveau, place, accord, en_salle = COUPS[p['voix']]
        son = frappe(fichier, accord)
        x = sum(en_rond(son * niveau * vel / 127, round(instant(debut, pas, r) * TAUX), n) for debut, vel in p['notes'])
        angle = (place + 1) * np.pi / 4
        y = np.stack([x * np.cos(angle), x * np.sin(angle)]) * np.sqrt(2)
        sec += y
        if en_salle:
            salle_ += y
    y = sec
    if 'salle' in r:
        y = y + reverberation(salle_, r['salle'] / 1000, r['envoi'], 200) - salle_
    if 'saturation' in r:
        fort = intensite(y)
        y = au_niveau(saturer(y, r['saturation']), fort)
    if 'aigu' in r:
        y = filtre_rond(y, plateau_aigu(r['aigu'], -r['adoucir']))
    return y


def machine_basse(notes, r, ctx):
    n, pas = ctx['n'], ctx['pas']
    freq, phase, porte, force, depuis = partition(notes, n, pas, r)
    x = scie(freq, phase)
    if 'coupure' in r:
        x = echelle(x, ouverture(r, force, depuis), 4 * r['resonance'] / 100)
    x = x * porte * force
    if 'coupeBas' in r:
        x = filtre_rond(x, coupe_bas(r['coupeBas']))
    if 'saturation' in r:
        x = saturer(x, r['saturation'])
    # LE MEME NIVEAU A CHAQUE ETAPE pour la premiere piste : plus fort
    # sonnerait mieux sans rien apprendre.
    if 'chorus' in r:
        x = chorus(x, r['chorus'])
    x = au_niveau(x, NIVEAU['basse'] - (1 if 'coupeBas' in r else 0))
    if 'coupeBas' in r:
        s = np.sin(2 * np.pi * phase) * porte * np.sqrt(force)
        x = x + s / efficace(s) * SUB
    return x


def effets(x, r, ctx, niveau):
    """La suite commune aux synthes : coupe-bas, saturation, chorus, echo, salle."""
    if 'coupeBas' in r:
        x = filtre_rond(x, coupe_bas(r['coupeBas']))
    if 'saturation' in r:
        x = saturer(x, r['saturation'])
    if 'chorus' in r:
        x = chorus(x, r['chorus'])
    # LE SON SEC GARDE SON NIVEAU, l'espace s'ajoute autour
    x = au_niveau(x, niveau)
    sec = x
    if 'delay' in r:
        x = delay(sec, r['delay'] / 1000, r['delayRetour'], r['delayDose'])
    if 'reverb' in r:
        x = stereo(x) + reverberation(sec, r['reverb'], r['reverbDose']) - stereo(sec)
    return x


def machine_sequence(notes, r, ctx):
    return effets(polyphonie(notes, ctx['n'], ctx['pas'], r, 'carree'), r, ctx, NIVEAU['sequence'])


def machine_nappe(notes, r, ctx):
    return effets(polyphonie(notes, ctx['n'], ctx['pas'], r, 'scie'), r, ctx, NIVEAU['nappe'])


def machine_lead(notes, r, ctx):
    freq, phase, porte, force, depuis = partition(notes, ctx['n'], ctx['pas'], r)
    x = scie(freq, phase)
    if 'coupure' in r:
        x = echelle(x, ouverture(r, force, depuis), 4 * r['resonance'] / 100)
        x = filtre_rond(x, coupe_bas_resonant(r['grave'], r['resonance']))
    return effets(x * porte * force, r, ctx, NIVEAU['lead'])


MACHINES = {
    'kick': machine_kick,
    'batterie': machine_batterie,
    'basse': machine_basse,
    'sequence': machine_sequence,
    'nappe': machine_nappe,
    'lead': machine_lead,
}


# ─── Une etape, puis un son, puis le style ────────────────────────────────


def coups(grille, pas):
    """« 9---5--- » : un caractere par pas, un chiffre pour la force. La grille
    se repete jusqu'au bout de la boucle."""
    return [(i, int(grille[i % len(grille)]) * 14) for i in range(pas) if grille[i % len(grille)] != '-']


def lire_motif(motif, pas):
    """Des coups s'ecrivent en pistes, tout le reste en notes."""
    return motif if isinstance(motif[0], list) else [{**p, 'notes': coups(p['grille'], pas)} for p in motif]


def etape(son, rang, ctx):
    """Le son de l'etape `rang` : les reglages de toutes celles d'avant."""
    r = {}
    for e in son['etapes'][: rang + 1]:
        for x in e['reglages']:
            if 'cle' in x:
                r[x['cle']] = x['valeur']
    motif = lire_motif(son['motifs'][son['etapes'][rang]['motif']], ctx['total'])
    y = MACHINES[son['machine']](motif, r, ctx)
    if 'reduction' in r:
        y = y * plongeon(ctx['n'], ctx['frappes'], ctx['pas'], r)
    return y * 10 ** (son.get('niveau', 0) / 20)


BANDES = 30 * 2 ** (np.arange(0, 9 * 8 + 1) / 8)  # de 30 Hz a 15 kHz, huit par octave


def spectre(x):
    """L'energie par tiers d'octave glissant, en dB."""
    y = np.atleast_2d(x)
    p = sum(np.abs(np.fft.rfft(v)) ** 2 for v in y) / len(y) / y.shape[1] ** 2 * 2
    f = np.fft.rfftfreq(y.shape[1], 1 / TAUX)
    cumul = np.concatenate([[0], np.cumsum(p)])
    a, b = np.searchsorted(f, BANDES * 2 ** (-1 / 6)), np.searchsorted(f, BANDES * 2 ** (1 / 6))
    return 10 * np.log10(np.maximum(cumul[b] - cumul[a], 1e-12))


def ecrire_mp3(chemin, x):
    y = np.atleast_2d(x)
    marge = round(BORD_DE_BOUCLE * TAUX)
    y = np.concatenate([y[:, -marge:], y, y[:, :marge]], axis=1)
    chemin.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(
        ['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(TAUX), '-ac', str(len(y)), '-i', 'pipe:0',
         '-map_metadata', '-1', '-codec:a', 'libmp3lame', '-q:a', '3', str(chemin)],
        input=y.T.astype(np.float32).tobytes(), check=True,
    )  # fmt: skip


def contexte(tuto):
    pas = 60 / tuto['bpm'] / 4
    kick = next(s for s in tuto['sons'] if s['id'] == 'kick')
    frappes = [i for i, _ in coups(kick['motifs'][kick['etapes'][-1]['motif']][0]['grille'], tuto['pas'])]
    return {'pas': pas, 'total': tuto['pas'], 'n': round(tuto['pas'] * pas * TAUX), 'frappes': frappes}


def un_son(travail):
    tuto, i = travail
    ctx = contexte(tuto)
    return [etape(tuto['sons'][i], k, ctx) for k in range(len(tuto['sons'][i]['etapes']))]


def rendre(tuto):
    """Toutes les etapes de tous les sons, avant l'ecriture."""
    with ProcessPoolExecutor(4) as equipe:
        return list(equipe.map(un_son, [(tuto, i) for i in range(len(tuto['sons']))]))


def main():
    for style in sys.argv[1:] or sorted(p.stem for p in TUTOS.glob('*.json')):
        tuto = json.loads((TUTOS / f'{style}.json').read_text())
        sons = rendre(tuto)
        finals = [stereo(s[-1]) for s in sons]
        # le plafond est celui de l'ensemble ET de chaque etape avec ce qui la precede
        crete = max(
            np.abs(stereo(x) + sum(finals[:i], np.zeros_like(finals[0]))).max() for i, s in enumerate(sons) for x in s
        )
        plafond = 10 ** (-1.5 / 20) / max(crete, np.abs(sum(finals)).max())
        mesures = {'hz': [round(float(f), 1) for f in BANDES], 'sons': {}}
        for i, (son, etapes) in enumerate(zip(tuto['sons'], sons)):
            reste = sum(finals[:i]) if i else None
            haut = max(spectre(x).max() for x in ([reste] if i else []) + etapes)
            courbe = lambda x: [round(float(v), 1) for v in np.maximum(spectre(x) - haut, -60)]  # noqa: E731, B023
            fort = max(intensite(x) for x in etapes) + 20 * np.log10(plafond)
            pointe = max(np.abs(x).max() for x in etapes) * plafond
            mesures['sons'][son['id']] = {
                'reste': courbe(reste) if i else None,
                'etapes': [courbe(x) for x in etapes],
                'seul': round(float(min(10 ** ((SEUL - fort) / 20), 0.89 / pointe)), 2),
            }
            for k, x in enumerate(etapes):
                ecrire_mp3(SONS / 'tutos' / style / f"{son['id']}-{k + 1}.mp3", x * plafond)
        MESURES.mkdir(exist_ok=True)
        (MESURES / f'{style}.json').write_text(json.dumps(mesures, separators=(',', ':')) + '\n')
        print(f"{style} : {sum(map(len, sons))} boucles, ensemble a {intensite(sum(finals) * plafond):.1f} LUFS")


if __name__ == '__main__':
    main()
