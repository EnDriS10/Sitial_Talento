#!/usr/bin/env python3
"""Genera la música de temporadas (Assets/audio/*.mp3).

Composiciones de dominio público, arregladas aquí mismo y tocadas con las muestras
FluidR3_GM (CC BY 3.0) de https://github.com/gleitz/midi-js-soundfonts
Uso:  python3 scripts/generar-musica.py [carpeta_cache]      (necesita numpy y ffmpeg)
"""
import base64, re, subprocess, sys, urllib.request
from pathlib import Path
import numpy as np

SR = 44100
RAIZ = Path(__file__).resolve().parent.parent
CACHE = Path(sys.argv[1] if len(sys.argv) > 1 else '/tmp/soundfont')
SALIDA = RAIZ / 'Assets' / 'audio'
BASE = 'https://raw.githubusercontent.com/gleitz/midi-js-soundfonts/gh-pages/FluidR3_GM/'

NOTAS = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
BEMOL = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']

def midi(n):
    m = re.fullmatch(r'([A-G])([#b]?)(\d)', n)
    return 12 * (int(m[3]) + 1) + NOTAS[m[1]] + {'#': 1, 'b': -1, '': 0}[m[2]]

_bancos, _muestras = {}, {}
def muestra(inst, m):
    if (inst, m) not in _muestras:
        if inst not in _bancos:
            CACHE.mkdir(parents=True, exist_ok=True)
            f = CACHE / f'{inst}.js'
            if not f.exists():
                urllib.request.urlretrieve(f'{BASE}{inst}-mp3.js', f)
            _bancos[inst] = dict(re.findall(r'"([A-G]b?\d)": "data:audio/mp3;base64,([^"]+)"', f.read_text()))
        datos = base64.b64decode(_bancos[inst][f'{BEMOL[m % 12]}{m // 12 - 1}'])
        crudo = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'pipe:0', '-f', 'f32le', '-ac', '1', '-ar', str(SR), 'pipe:1'],
                               input=datos, capture_output=True, check=True).stdout
        _muestras[(inst, m)] = np.frombuffer(crudo, np.float32).copy()
    return _muestras[(inst, m)]

def voz(texto):
    """'G4:1.5 A4:.5 r:1 G4' -> [(nota|None, pulsos)]"""
    out = []
    for t in texto.replace('|', ' ').split():
        n, _, d = t.partition(':')
        out.append((None if n == 'r' else n, float(d or 1)))
    return out

ACORDES = {
    'C': 'C E G', 'G': 'G B D', 'G7': 'G B D F', 'F': 'F A C', 'Am': 'A C E', 'Dm': 'D F A',
    'D': 'D F# A', 'D7': 'D F# A C', 'E': 'E G# B', 'E7': 'E G# B D', 'A': 'A C# E',
    'Bm': 'B D F#', 'F#m': 'F# A C#', 'F#': 'F# A# C#',
}

def acorde(nombre, octava):
    notas = [midi(f'{n}{octava}') for n in ACORDES[nombre].split()]
    return [n if n >= notas[0] else n + 12 for n in notas]

class Pista:
    def __init__(self, bpm):
        self.seg = 60 / bpm
        self.eventos = []      # (inicio_s, inst, midi, dur_s, volumen, paneo)
    def nota(self, pulso, inst, m, pulsos, vol, pan=0.0):
        self.eventos.append((pulso * self.seg, inst, m, pulsos * self.seg, vol, pan))

# Cuánto sigue sonando cada instrumento después de soltar la nota (s)
COLA = {'music_box': 1.6, 'celesta': 1.4, 'orchestral_harp': 1.8, 'acoustic_grand_piano': 1.1, 'acoustic_guitar_nylon': 1.0,
        'string_ensemble_1': 0.5, 'flute': 0.18, 'vibraphone': 1.3, 'pizzicato_strings': 0.6, 'contrabass': 0.3}

def mezclar(p, pulsos_total):
    largo = int(pulsos_total * p.seg * SR)
    cola = int(SR * 4)
    buf = np.zeros((largo + cola, 2), np.float32)
    rng = np.random.default_rng(7)
    for t, inst, m, dur, vol, pan in p.eventos:
        s = muestra(inst, m)
        rel = COLA[inst]
        n = min(len(s), int((dur + rel) * SR))
        x = s[:n].copy()
        r = min(n, int(rel * SR))
        x[-r:] *= np.linspace(1, 0, r) ** 2
        if inst == 'string_ensemble_1':
            a = min(n, int(0.35 * SR))
            x[:a] *= np.linspace(0, 1, a)
        # humanizar un poco: nunca dos notas exactamente iguales
        i = max(0, int((t + rng.uniform(-.008, .008)) * SR))
        x = x[:len(buf) - i] * vol * rng.uniform(.9, 1.06)
        buf[i:i + len(x), 0] += x * (1 - max(0, pan))
        buf[i:i + len(x), 1] += x * (1 + min(0, pan))
    # reverberación de sala pequeña
    n_ir = int(SR * 2.2)
    env = np.exp(-np.arange(n_ir) / (SR * 0.45))
    tam = 1
    while tam < len(buf) + n_ir:
        tam *= 2
    out = buf.copy()
    for c in range(2):
        ir = np.random.default_rng(11 + c).standard_normal(n_ir) * env
        ir = np.convolve(ir, np.ones(6) / 6, 'same')            # sin agudos ásperos
        ir[:int(.018 * SR)] = 0
        ir /= np.sqrt((ir ** 2).sum())
        humedo = np.fft.irfft(np.fft.rfft(buf[:, c], tam) * np.fft.rfft(ir, tam), tam)[:len(buf)]
        out[:, c] += humedo.astype(np.float32) * 0.30
    # la cola se suma al principio: el bucle no tiene corte
    bucle = out[:largo].copy()
    bucle[:cola] += out[largo:largo + cola]
    return bucle

def melodia(p, desde, texto, inst, vol, pan=0.12, octava=0):
    t = desde
    for n, d in voz(texto):
        if n:
            p.nota(t, inst, midi(n) + 12 * octava, d, vol, pan)
        t += d
    return t

def acompanar(p, desde, acordes, compas, inst='orchestral_harp', patron='arpegio', vol=.34, cuerdas=.10):
    """acordes: un nombre por compás; 'F/G' = medio compás cada uno."""
    t = desde
    for barra in acordes.split():
        partes = barra.split('/')
        d = compas / len(partes)
        for nombre in partes:
            grave = acorde(nombre, 2)[0]
            notas = acorde(nombre, 3)
            if cuerdas:
                for m in acorde(nombre, 3)[:3]:
                    p.nota(t, 'string_ensemble_1', m, d, cuerdas, -.2)
            if patron == 'arpegio':
                serie = [grave, notas[0], notas[1], notas[2], notas[0] + 12, notas[2], notas[1], notas[2]]
                for k in range(int(d * 2)):
                    p.nota(t + k / 2, inst, serie[k % len(serie)], .9, vol * (1 if k == 0 else .72), -.25)
            elif patron == 'vals':
                p.nota(t, inst, grave, 1, vol, -.2)
                for k in range(1, int(d)):
                    for m in notas[:3]:
                        p.nota(t + k, inst, m, .9, vol * .55, -.25)
            elif patron == 'marcha':
                for k in range(int(d)):
                    if k % 2 == 0:
                        p.nota(t + k, inst, grave if k % 4 == 0 else acorde(nombre, 2)[2], 1, vol, -.2)
                    else:
                        for m in notas[:3]:
                            p.nota(t + k, inst, m, .8, vol * .55, -.25)
            t += d
    return t

def cancion(bpm, compas, mel, acordes, vueltas, patron='arpegio', acomp='orchestral_harp', cuerdas=.085, entrada=True):
    """vueltas: [(instrumento, volumen, octava), …]: la melodía se repite cambiando de timbre."""
    p = Pista(bpm)
    t = 0
    if entrada:
        t = acompanar(p, 0, acordes.split()[0] + ' ' + acordes.split()[-1], compas, acomp, patron, .3, cuerdas)
    for inst, vol, octava in vueltas:
        fin = melodia(p, t, mel, inst, vol, octava=octava)
        fin2 = acompanar(p, t, acordes, compas, acomp, patron, .3, cuerdas)
        assert abs(fin - fin2) < 1e-6, (fin - t, fin2 - t)
        t = fin
    return p, t

# ── Repertorio ────────────────────────────────────────────────────────────
def noche_de_paz():
    a = 'G4:1.5 A4:.5 G4 | E4:3 |'
    mel = (a + a + 'D5:2 D5 | B4:3 | C5:2 C5 | G4:3 |'
           + 'A4:2 A4 | C5:1.5 B4:.5 A4 | G4:1.5 A4:.5 G4 | E4:3 |' * 2
           + 'D5:2 D5 | F5:1.5 D5:.5 B4 | C5:3 | E5:3 | C5 G4 E4 | G4:1.5 F4:.5 D4 | C4:3 | r:3')
    ac = 'C C C C G G C C F F C C F F C C G G C C C G7 C C'
    return cancion(76, 3, mel, ac, [('music_box', .55, 1), ('flute', .34, 0)])

def jingle_bells():
    a = 'E4 E4 E4:2 | E4 E4 E4:2 | E4 G4 C4:1.5 D4:.5 | E4:4 | F4 F4 F4:1.5 F4:.5 | F4 E4 E4 E4:.5 E4:.5 |'
    mel = a + 'E4 D4 D4 E4 | D4:2 G4:2 |' + a + 'G4 G4 F4 D4 | C4:4'
    ac = 'C C C C F C D7 G C C C C F C G7 C'
    return cancion(112, 4, mel, ac, [('celesta', .55, 1), ('music_box', .5, 1)], patron='marcha', cuerdas=.07)

def deck_the_halls():
    a = 'G5:1.5 F5:.5 E5 D5 | C5 D5 E5 C5 | D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 | C5 B4 C5:2 |'
    puente = 'D5:1.5 E5:.5 F5 D5 | E5:1.5 F5:.5 G5 D5 | E5:.5 F#5:.5 G5 A5:.5 B5:.5 C6 | B5 A5 G5:2 |'
    mel = a + a + puente + a
    una = 'C C G7/C G7/C'
    ac = f'{una} {una} G C/G C/D7 G {una}'
    return cancion(108, 4, mel, ac, [('celesta', .5, 0), ('flute', .3, 0)], patron='marcha', cuerdas=.07)

def we_wish():
    mel = ('C5 C5:.5 D5:.5 C5:.5 B4:.5 | A4 A4 A4 | D5 D5:.5 E5:.5 D5:.5 C5:.5 | B4 G4 G4 |'
           'E5 E5:.5 F5:.5 E5:.5 D5:.5 | C5 A4 G4:.5 G4:.5 | A4 D5 B4 | C5:2 G4 |'
           'C5 C5 C5 | B4:2 B4 | C5 B4 A4 | G4:2 D5 | E5 D5 C5 | G5 G4 G4:.5 G4:.5 | A4 D5 B4 | C5:2 G4')
    ac = 'C F D7 G E7 Am F/G7 C C G D7 G C C F/G7 C'
    return cancion(108, 3, mel, ac, [('music_box', .55, 0), ('celesta', .5, 0)], patron='vals')

def auld_lang_syne():
    mel = ('C5:1.5 C5:.5 C5 E5 | D5:1.5 C5:.5 D5 E5 | C5:1.5 C5:.5 E5 G5 | A5:3 A5 |'
           'G5:1.5 E5:.5 E5 C5 | D5:1.5 C5:.5 D5 E5 | C5:1.5 A4:.5 A4 G4 | C5:4')
    ac = 'C G7 C F C G7 F/G7 C'
    return cancion(78, 4, mel, ac, [('acoustic_grand_piano', .5, 0), ('flute', .32, 0), ('music_box', .5, 0)])

def canon():
    bajos = 'D/A Bm/F#m G/D G/A'
    v1 = 'F#5:2 E5:2 | D5:2 C#5:2 | B4:2 A4:2 | B4:2 C#5:2 |'
    v2 = 'D5:2 C#5:2 | B4:2 A4:2 | G4:2 F#4:2 | G4:2 E4:2 |'
    v3 = 'D4 F#4 A4 G4 | F#4 D4 F#4 E4 | D4 B3 D4 A4 | G4 B4 A4 G4 |'
    return cancion(66, 4, v1 + v2 + v3 + v1, ' '.join([bajos] * 4),
                   [('flute', .3, 0)], cuerdas=.09)

def gymnopedie():
    p = Pista(72)
    frase = ' r F#5 A5 | G5 F#5 C#5 | B4 C#5 D5 | A4:3 | '
    mel = 'r:12 |' + frase + 'F#4:3 F#4:3 F#4:3 F#4:3' + frase + 'E4:3 E4:3 E4:3 E4:3'
    total = melodia(p, 0, mel, 'acoustic_grand_piano', .55)
    for k in range(int(total // 3)):
        bajo, notas = [('G2', 'B3 D4 F#4'), ('D2', 'A3 C#4 F#4')][k % 2]
        p.nota(k * 3, 'acoustic_grand_piano', midi(bajo), 3, .34, -.2)
        for n in notas.split():
            p.nota(k * 3 + 1, 'acoustic_grand_piano', midi(n), 2, .2, -.2)
    return p, total

def minueto():
    a = 'D5 G4:.5 A4:.5 B4:.5 C5:.5 | D5 G4 G4 | E5 C5:.5 D5:.5 E5:.5 F#5:.5 | G5 G4 G4 | C5 D5:.5 C5:.5 B4:.5 A4:.5 | B4 C5:.5 B4:.5 A4:.5 G4:.5 |'
    mel = a + 'F#4 G4:.5 A4:.5 B4:.5 G4:.5 | A4:3 |' + a + 'A4 B4:.5 A4:.5 G4:.5 F#4:.5 | G4:3'
    ac = 'G G C G Am G D7 D G G C G Am G D7 G'
    return cancion(100, 3, mel, ac, [('flute', .3, 0), ('acoustic_guitar_nylon', .6, 0)],
                   patron='vals', acomp='acoustic_guitar_nylon', cuerdas=.05)

def fur_elise():
    p = Pista(132)
    ida = 'E5:.5 D#5:.5 E5:.5 B4:.5 D5:.5 C5:.5 | A4 r:.5 C4:.5 E4:.5 A4:.5 | B4 r:.5 E4:.5 '
    a = 'E5:.5 D#5:.5 |' + ida + 'G#4:.5 B4:.5 | C5 r:.5 E4:.5 E5:.5 D#5:.5 |' + ida + 'C5:.5 B4:.5 | A4:3 |'
    total = melodia(p, 2, a * 3, 'acoustic_grand_piano', .5) + 1
    bajos = {'Am': 'A2 E3 A3', 'E': 'E2 E3 G#3'}
    for v in range(3):
        base = 2 + v * 25  # cada vuelta dura 25 pulsos
        for pulso, ac in [(4, 'Am'), (7, 'E'), (10, 'Am'), (16, 'Am'), (19, 'E'), (22, 'Am')]:
            for k, n in enumerate(bajos[ac].split()):
                p.nota(base + pulso + k * .5, 'acoustic_grand_piano', midi(n), 1.5, .3, -.2)
    return p, total

def himno_alegria():
    a = 'E4 E4 F4 G4 | G4 F4 E4 D4 | C4 C4 D4 E4 |'
    mel = (a + 'E4:1.5 D4:.5 D4:2 |' + a + 'D4:1.5 C4:.5 C4:2 |'
           'D4 D4 E4 C4 | D4 E4:.5 F4:.5 E4 C4 | D4 E4:.5 F4:.5 E4 D4 | C4 D4 G3:2 |' + a + 'D4:1.5 C4:.5 C4:2')
    ac = 'C G C C/G C G C G/C G C G C/G C G C G/C'
    return cancion(96, 4, mel, ac, [('flute', .32, 1), ('celesta', .5, 1)])

def cumpleanos():
    mel = ('G4:.75 G4:.25 | A4 G4 C5 | B4:2 G4:.75 G4:.25 | A4 G4 D5 | C5:2 G4:.75 G4:.25 |'
           'G5 E5 C5 | B4 A4 F5:.75 F5:.25 | E5 C5 D5 | C5:3')
    p = Pista(96)
    t = 0
    for inst, vol in [('music_box', .6), ('celesta', .55), ('music_box', .6)]:
        melodia(p, t + 2, mel, inst, vol)
        acompanar(p, t + 3, 'C G7 G7 C C F C/G7 C', 3, patron='vals', vol=.3, cuerdas=.07)
        t += 27
    return p, t

def rey_montana():
    p = Pista(88)
    mel = ('B3:.5 C#4:.5 D4:.5 E4:.5 F#4:.5 D4:.5 F#4 | F4:.5 C#4:.5 F4 E4:.5 C4:.5 E4 |'
           'B3:.5 C#4:.5 D4:.5 E4:.5 F#4:.5 D4:.5 F#4:.5 B4:.5 | A4:.5 F#4:.5 D4:.5 F#4:.5 A4:2 |')
    t = 0
    for inst, vol, octava in [('pizzicato_strings', .55, 0), ('vibraphone', .4, 1), ('pizzicato_strings', .55, 0), ('music_box', .45, 1)]:
        fin = melodia(p, t, mel, inst, vol, octava=octava)
        for k in range(16):
            n = (['B2', 'F#3'] * 2 + ['C#3', 'G#3', 'C3', 'G3'] + ['B2', 'F#3'] * 2 + ['D3', 'A3'] * 2)[k]
            p.nota(t + k, 'contrabass' if k % 2 == 0 else 'pizzicato_strings', midi(n), .6, .3, -.2)
        t = fin
    return p, t

def cifras_de_pi():
    p = Pista(92)
    escala = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5']
    cifras = '314159265358979323846264338327950288419716939937510582097494459230781640628620899862803482534211706'[:96]
    for k, c in enumerate(cifras):
        p.nota(k, 'vibraphone', midi(escala[int(c)]), 1.2, .42, .15)
    total = len(cifras)
    acompanar(p, 0, ' '.join(['C', 'Am', 'F', 'G'] * 6), 4, vol=.24, cuerdas=.07)
    return p, total

PIEZAS = {
    'noche-de-paz': noche_de_paz, 'jingle-bells': jingle_bells, 'deck-the-halls': deck_the_halls,
    'we-wish': we_wish, 'auld-lang-syne': auld_lang_syne, 'canon': canon, 'minueto': minueto,
    'gymnopedie': gymnopedie, 'fur-elise': fur_elise, 'himno-alegria': himno_alegria,
    'cumpleanos': cumpleanos, 'rey-montana': rey_montana, 'pi': cifras_de_pi,
}

if __name__ == '__main__':
    SALIDA.mkdir(parents=True, exist_ok=True)
    for nombre, f in PIEZAS.items():
        p, pulsos = f()
        x = mezclar(p, pulsos)
        # mismo volumen percibido en todas, sin saturar
        x *= min(.085 / np.sqrt((x ** 2).mean()), .89 / np.abs(x).max())
        destino = SALIDA / f'{nombre}.mp3'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', 'pipe:0',
                        '-b:a', '80k', str(destino)], input=x.astype(np.float32).tobytes(), check=True)
        print(f'{nombre:16} {len(x) / SR:6.1f} s  {destino.stat().st_size / 1024:6.0f} KB')
