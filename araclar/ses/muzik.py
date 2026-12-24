#!/usr/bin/env python3
"""Bölge müziklerini gerçek orkestra kayıtlarından (VSCO 2 CE, CC0) nota nota kurar. Kullanım: python muzik.py <vsco-2-ce> <free-sfx-library> <çıktı> [ad ...]"""
import sys, os, re, glob, subprocess, numpy as np, soundfile as sf
from fractions import Fraction
from scipy.signal import resample_poly, fftconvolve, butter, sosfilt
VS, FS, OUT = sys.argv[1:4]; SR = 44100; NN = 'C C# D D# E F F# G G# A A# B'.split(); rng = np.random.default_rng(7)
def midi(s): m = re.fullmatch(r'([A-G]#?)(-?\d)', s); return NN.index(m[1]) + 12 * (int(m[2]) + 1)
# ad: klasör, dosya süzgeci (yumuşak, güçlü), sekizli farkı, pan, düzey, ön alma sn, sönme sn
I = {
 'keman': ('Strings/Violin Section/susVib', ('_v1', '_v2'), 12, -.35, .55, .10, .5), 'viyola': ('Strings/Viola Section/susvib', ('_v1', '_v2'), 12, .15, .6, .10, .5), 'cello': ('Strings/Cello Section/susvib', ('_v1', '_v3'), 12, .3, .7, .10, .5),
 'bas': ('Strings/Solo Contrabass/SusVib', ('_v1', '_v3'), 12, .1, .6, .08, .5), 'arp': ('Strings/Harp', ('',), 0, -.15, .8, 0, 1.4), 'flut': ('Woodwinds/Flute/susvib', ('',), 12, .12, .5, .05, .25),
 'korno': ('Brass/F Horn/sus', ('_v1', '_v2', '_v3'), 12, -.2, .6, .05, .35), 'can': ('Percussion/Glock', ('',), 12, .3, .35, 0, 1.5), 'titrek': ('Strings/Violin Section/Trem', ('_v1', '_v2'), 12, -.3, .45, .06, .6),
 'cspic': ('Strings/Cello Section/spic', ('_v1', '_v2'), 12, .25, .85, .01, .15), 'vspic': ('Strings/Violin Section/Spic', ('_v1', '_v2'), 12, -.3, .5, .01, .12), 'yspic': ('Strings/Viola Section/spic', ('_v1', '_v2'), 12, .1, .6, .01, .12),
 'cpizz': ('Strings/Cello Section/pizzT', ('_v1', '_v2'), 12, .2, .8, 0, .3), 'ctitrek': ('Strings/Cello Section/trem', ('_v1', '_v2'), 12, .25, .6, .06, .6),
}
D = {'kos': 'VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_ff_1.wav', 'kosy': 'VSCO 1 Percussion/drums/other/ethnic/giant/mallet/EthnicLargeMallet_hit_mf_1.wav', 'el': 'VSCO 1 Percussion/drums/other/ethnic/giant/hand/EthnicLargeHand_hit_mp_1.wav', 'el2': 'VSCO 1 Percussion/drums/other/ethnic/giant/hand/EthnicLargeHand_hit_p_1.wav',
     'tim': 'Percussion/Timpani/Timpani2_Hit_v4_rr1_Sum.wav', 'timy': 'Percussion/Timpani/Timpani2_Hit_v1_rr1_Sum.wav', 'def': 'F:karoryfer/percussion/frame_drum_16.wav', 'dav': 'F:karoryfer/percussion/medieval_drum_24.wav', 'gong': 'F:sgossner/VCSO-2-CE/Percussion/gongHit_f.wav', 'zil': 'F:sgossner/VCSO-2-CE/Percussion/susCymb1-cresc-Long_v1.wav'}
C, IX = {}, {}
def read(p):
    if p not in C:
        x, sr = sf.read(p, dtype='float32'); x = x.mean(1) if x.ndim > 1 else x
        if sr != SR: f = Fraction(SR, sr); x = resample_poly(x, f.numerator, f.denominator)
        e = np.abs(x); i = np.argmax(e > e.max() * .04); x = x[max(0, i - 60):]; C[p] = (x / np.sqrt(np.mean(np.sort(x[:SR * 2] ** 2)[-SR // 2:]) + 1e-9) * .12).astype('float32')
    return C[p]
def index(k):
    if k not in IX:
        d, vs, o = I[k][:3]; L = {}
        for p in glob.glob(f'{VS}/{d}/*.wav'):
            m = re.search(r'_([A-G]#?)(\d)(?=_|\.)', os.path.basename(p))
            if m and not os.path.basename(p).startswith('glock_medium_C7'): L.setdefault(midi(m[1] + m[2]) + o, []).append(p)
        IX[k] = L
    return IX[k]
class Parca:
    def __init__(s, bpm, bars, tail=5): s.q = 60 / bpm; s.L = bars * 4 * s.q; s.b = np.zeros((2, int((s.L + tail) * SR) + SR), 'float32'); s.w = np.zeros_like(s.b)
    def mix(s, x, t, pan, wet):
        i = int(max(0, t) * SR); x = x[:s.b.shape[1] - i]; a = (pan + 1) * np.pi / 4
        for c, g in ((0, np.cos(a)), (1, np.sin(a))): s.b[c, i:i + len(x)] += x * g; s.w[c, i:i + len(x)] += x * g * wet
    def n(s, k, note, at, dur, v=.7, wet=.5):  # at, dur: vuruş
        m = midi(note) if isinstance(note, str) else note; d, vs, o, pan, g, pre, rel = I[k]; L = index(k); b = min(L, key=lambda q: (abs(q - m), q)); ps = sorted(L[b]); vv = vs[min(len(vs) - 1, int(v * len(vs)))]; c = [p for p in ps if vv in p] or ps; x = read(c[rng.integers(len(c))])
        if m != b: f = Fraction(2 ** ((b - m) / 12)).limit_denominator(90); x = resample_poly(x[:int((dur * s.q + rel + 1) * SR * 1.6)], f.numerator, f.denominator)
        n = int((dur * s.q + pre + rel) * SR); x = x[:n].copy(); r = min(len(x), int(rel * SR)); x[-r:] *= np.linspace(1, 0, r) ** 1.5; s.mix(x * g * (.35 + .65 * v), at * s.q - pre + rng.uniform(-.008, .008), pan, wet)
    def d(s, k, at, v=.7, wet=.4, p=1):
        f = D[k]; x = read(FS + '/sounds/stargate-sample-pack/' + f[2:] if f[:2] == 'F:' else VS + '/' + f)
        if p != 1: q = Fraction(1 / p).limit_denominator(40); x = resample_poly(x, q.numerator, q.denominator)
        x = x[:int(4.5 * SR)].copy(); x[-SR // 2:] *= np.linspace(1, 0, SR // 2) if len(x) > SR // 2 else 1; s.mix(x * v, at * s.q + rng.uniform(-.004, .004), 0, wet)
    def ezgi(s, k, at, txt, v=.7, wet=.6):  # "B4:1.5 D5:.5 -:2"
        for a in txt.split():
            if a == '|': continue
            m, q = a.split(':'); q = float(q); m != '-' and s.n(k, m, at, q * .97, v * rng.uniform(.92, 1.05), wet); at += q
    def bitir(s, ad, db=-19, wet=.5):
        n = int(2.6 * SR); t = np.arange(n) / SR; ir = np.stack([rng.normal(size=n) * np.exp(-t * 2.6) * np.minimum(1, t / .02) for _ in 'ab']); ir = sosfilt(butter(1, 4200, 'low', fs=SR, output='sos'), ir); ir /= np.sqrt((ir ** 2).sum(1, keepdims=True))
        y = s.b + np.stack([fftconvolve(s.w[c], ir[c])[:s.b.shape[1]] for c in (0, 1)]) * wet; y = sosfilt(butter(2, 38, 'high', fs=SR, output='sos'), y); L = int(s.L * SR); y = y[:, :L + int(4.5 * SR)]; k = int(1.5 * SR); y[:, -k:] *= np.linspace(1, 0, k)
        y *= 10 ** (db / 20) / np.sqrt(np.mean(y[:, :L] ** 2)); y = np.tanh(y * 1.05) / 1.05; w = f'/tmp/{ad}.wav'; sf.write(w, y.T, SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-c:a', 'libmp3lame', '-b:a', '96k', f'{OUT}/{ad}.mp3'], check=True); print(ad, 'döngü', round(s.L, 3), 'sn', os.path.getsize(f'{OUT}/{ad}.mp3') // 1024, 'KB', 'tepe', round(float(np.abs(y).max()), 2))
def ped(p, k, ch, bar, v, n=4, w=.6):  # yaylı yastığı
    for i, m in enumerate(ch): p.n(k, m, bar * 4, n, v, w)
def koy():
    p = Parca(84, 16); B = ['G2', 'F#2', 'E2', 'C2', 'B2', 'A2', 'D2', 'G2', 'E2', 'B2', 'C2', 'G2', 'A2', 'B2', 'C2', 'D2']; A = ['G3 B3 D4 G4', 'A3 D4 F#4 A4', 'G3 B3 E4 G4', 'G3 C4 E4 G4', 'G3 D4 G4 B4', 'A3 C4 E4 A4', 'A3 D4 F#4 C5', 'G3 B3 D4 G4', 'G3 B3 E4 G4', 'F#3 B3 D4 F#4', 'G3 C4 E4 G4', 'G3 B3 D4 G4', 'A3 C4 E4 A4', 'G3 D4 G4 B4', 'G3 C4 E4 G4', 'F#3 C4 D4 A4']
    for i in range(16):
        a = A[i].split(); seq = [0, 1, 2, 3, 2, 1, 2, 1] if i % 2 == 0 else [0, 2, 1, 3, 2, 3, 1, 2]
        for j, s in enumerate(seq): p.n('arp', a[s], i * 4 + j * .5, 1.5, .55 if j else .75, .4)
        p.n('arp', B[i], i * 4, 3.5, .7, .4); p.n('cpizz', B[i], i * 4, 1, .5, .35); p.n('cpizz', B[i], i * 4 + 2, 1, .3, .35); ped(p, 'viyola', a[:2], i, .3); i >= 8 and ped(p, 'keman', a[2:3], i, .3)
        p.d('el2', i * 4, .28); p.d('el2', i * 4 + 2.5, .16); p.d('def', i * 4 + 2, .12)
    p.ezgi('flut', 0, 'B4:1.5 D5:.5 G5:2 | F#5:1 E5:1 D5:2 | E5:1.5 F#5:.5 G5:1 B4:1 | E5:2 D5:1 C5:1 | B4:1.5 D5:.5 G5:1 D5:1 | C5:1 E5:1 A5:2 | F#5:1.5 E5:.5 D5:1 C5:1 | B4:3 -:1', .7)
    p.ezgi('keman', 32, 'G5:1.5 F#5:.5 E5:2 | D5:1 F#5:1 B4:2 | E5:1.5 D5:.5 C5:1 E5:1 | D5:3 -:1', .55); p.ezgi('flut', 48, 'C5:1.5 D5:.5 E5:1 A5:1 | G5:1.5 F#5:.5 G5:1 D5:1 | E5:1 D5:1 C5:1 E5:1 | D5:3 -:1', .7); p.bitir('m_village')
def orman():
    p = Parca(70, 16); P = ['D3 A3 E4', 'D3 A3 F#4', 'B2 F#3 D4', 'G2 D3 B3', 'F#3 A3 D4', 'E3 B3 G4', 'G3 B3 D4', 'E3 A3 C#4', 'B2 F#3 D4', 'G2 D3 B3', 'D3 A3 F#4', 'A2 E3 C#4', 'E3 B3 G4', 'G3 B3 D4', 'E3 A3 D4', 'E3 A3 C#4']; B = 'D2 D2 B1 G1 F#2 E2 G2 A2 B1 G1 D2 A1 E2 G2 A2 A1'.split()
    for i in range(16):
        a = P[i].split(); p.n('cello', a[0], i * 4, 4, .3); p.n('viyola', a[1], i * 4, 4, .3); p.n('keman', a[2], i * 4, 4, .25); p.n('bas', B[i], i * 4, 4, .25)
        for j, m in enumerate([a[0], a[1], a[2], midi(a[1]) + 12] if i % 2 == 0 else [a[1], a[2], midi(a[0]) + 24]): p.n('arp', m, i * 4 + j * (.75 if i % 4 else .5) + (0 if i % 2 == 0 else 1), 3, .5, .6)
        if i % 4 == 0: p.d('kosy', i * 4, .22, .6)
    p.ezgi('flut', 4, 'A4:1.5 D5:.5 E5:2 | F#5:2 E5:1 D5:1 | B4:3 -:1', .55); p.ezgi('flut', 24, 'D5:1.5 E5:.5 F#5:1 A5:1 | E5:3 -:1', .55); p.ezgi('korno', 32, 'F#4:2 D4:2 | B3:3 D4:1 | A4:2 F#4:2 | E4:4', .4); p.ezgi('flut', 48, 'G5:1.5 F#5:.5 E5:2 | D5:2 B4:2 | A4:2 D5:2 | C#5:3 -:1', .55); p.bitir('m_calm', -21)
def yaban():
    p = Parca(82, 16); P = ['A2 E3 C4', 'A2 E3 C4', 'F2 C3 A3', 'G2 D3 B3', 'A2 E3 C4', 'D3 A3 F4', 'E3 B3 G4', 'E3 B3 G#4', 'F2 C3 A3', 'C3 G3 E4', 'D3 A3 F4', 'A2 E3 C4', 'F2 C3 A3', 'G2 D3 B3', 'E3 A3 B3', 'E3 G#3 B3']; B = 'A1 A1 F1 G1 A1 D2 E2 E2 F1 C2 D2 A1 F1 G1 E1 E1'.split()
    for i in range(16):
        a = P[i].split(); b = midi(B[i]) + 12
        for j, m in enumerate([b, b + 12, b + 7, b + 12, b, b + 12, b + 7, midi(a[2])]): p.n('cpizz', m, i * 4 + j * .5, .8, .7 if j % 4 == 0 else .4, .35)
        p.n('bas', B[i], i * 4, 4, .35); p.n('viyola', a[1], i * 4, 4, .35); p.n('viyola', a[2], i * 4, 4, .3); i % 4 > 1 and p.n('titrek', midi(a[2]) + 12, i * 4, 4, .25)
        p.d('kosy', i * 4, .5); p.d('el', i * 4 + 1.5, .3); p.d('el', i * 4 + 2.5, .25); p.d('def', i * 4 + 3, .2)
    p.ezgi('korno', 0, 'A3:3 B3:1 | C4:3 B3:1 | A3:4 | G3:3 -:1 | E4:3 D4:1 | F4:2 D4:2 | E4:4 | -:4', .5); p.ezgi('keman', 32, 'A4:3 C5:1 | E5:3 D5:1 | F5:2 E5:1 D5:1 | C5:4 | A4:2 C5:2 | B4:2 D5:2 | E5:4 | D5:2 B4:2', .5); p.bitir('m_wild')
def karanlik():
    p = Parca(60, 14); P = ['D3 A3 F4', 'D3 A3 E4', 'A#2 F3 D4', 'G2 D3 A#3', 'D3 A3 F4', 'D#3 A#3 G4', 'G2 D3 A#3', 'A2 E3 C#4', 'A#2 F3 D4', 'F3 A3 C4', 'G2 D3 A#3', 'D3 A3 F4', 'D#3 A#3 G3', 'A2 E3 C#4']; B = 'D1 D1 A#0 G1 D1 D#1 G1 A1 A#0 F1 G1 D1 D#1 A1'.split()
    for i in range(14):
        a = P[i].split(); p.n('bas', B[i], i * 4, 4, .45); p.n('ctitrek', a[0], i * 4, 4, .3, .7); p.n('viyola', a[1], i * 4, 4, .28, .7); i % 2 and p.n('titrek', a[2], i * 4, 4, .22, .7)
        p.n('arp', a[0], i * 4 + 1, 4, .5, .8); p.n('arp', a[2], i * 4 + 2.5, 4, .35, .8); p.d('timy', i * 4, .4, .7); i % 2 == 0 and p.d('kosy', i * 4 + 3, .25, .8)
    p.ezgi('cello', 4, 'F4:3 E4:1 | D4:3 -:1', .45, .8); p.ezgi('flut', 16, 'A4:2 F4:1 E4:1 | D#4:3 -:1', .5, .9); p.ezgi('korno', 32, 'D4:3 C4:1 | A3:4 | A#3:2 G3:2 | A3:4', .35, .9); p.d('gong', 0, .25, .8); p.bitir('m_dark', -21, .7)
def kristal():
    p = Parca(66, 14); P = ['F#3 C#4 A4', 'D3 A3 F#4', 'A3 C#4 E4', 'E3 B3 G#4', 'F#3 C#4 A4', 'D3 A3 F#4', 'B2 F#3 D4', 'C#3 G#3 E4', 'D3 A3 F#4', 'E3 B3 G#4', 'F#3 C#4 A4', 'A3 C#4 E4', 'B2 F#3 D4', 'C#3 F#3 G#3']; B = 'F#1 D2 A1 E1 F#1 D2 B1 C#2 D2 E2 F#1 A1 B1 C#2'.split()
    for i in range(14):
        a = [midi(x) for x in P[i].split()]; p.n('bas', B[i], i * 4, 4, .25, .7); p.n('viyola', a[0], i * 4, 4, .3, .8); p.n('viyola', a[1], i * 4, 4, .3, .8); p.n('titrek', a[2], i * 4, 4, .25, .8)
        for j, m in enumerate([a[0], a[1], a[2], a[1] + 12, a[2] + 12, a[1] + 12, a[2], a[1]]): p.n('arp', m, i * 4 + j * .5, 2, .42, .7)
        for j in ([0, 2.5] if i % 2 else [1.5]): p.n('can', a[2 if j else 1] + 24, i * 4 + j, 2, .4, .9)
    p.ezgi('flut', 8, 'C#5:2 E5:2 | B4:3 -:1 | A4:1.5 B4:.5 C#5:2 | A4:3 -:1', .5, .9); p.ezgi('keman', 32, 'F#5:2 A5:2 | G#5:2 E5:2 | C#5:4 | E5:3 C#5:1 | D5:2 F#5:2 | G#5:4', .35, .9); p.bitir('m_mystic', -21, .7)
def boss():
    p = Parca(132, 32); P = ['D3 F3 A3', 'D3 F3 A3', 'A#2 D3 F3', 'C3 E3 G3', 'D3 F3 A3', 'D3 F3 A3', 'G2 A#2 D3', 'A2 C#3 E3', 'A#2 D3 F3', 'C3 E3 G3', 'D3 F3 A3', 'F3 A3 C4', 'G3 A#3 D4', 'A#2 D3 F3', 'A2 D3 E3', 'A2 C#3 E3']
    for i in range(32):
        a = [midi(x) for x in P[i % 16].split()]; b = a[0] - 12 if a[0] > 47 else a[0]; full = i >= 16
        for j in range(8): p.n('cspic', b + (0, 0, 12, 0, 0, 10 if i % 4 == 3 else 7, 12, 0)[j], i * 4 + j * .5, .5, .9 if j % 4 == 0 else .55, .3); p.n('yspic', a[j % 3] + 12, i * 4 + j * .5, .5, .5, .3); full and j % 2 and p.n('vspic', a[(j // 2) % 3] + 24, i * 4 + j * .5, .5, .6, .3)
        p.n('bas', b - 12 if b > 39 else b, i * 4, 3.8, .7, .4); p.d('kos', i * 4, .85); p.d('kosy', i * 4 + 1.5, .5); p.d('kos', i * 4 + 2, .6); p.d('el', i * 4 + 3, .45); p.d('el', i * 4 + 3.5, .4); i % 2 == 0 and p.d('tim', i * 4, .55); i % 4 == 3 and [p.d('tim', i * 4 + 2 + j * .5, .3 + j * .08) for j in range(4)]
        if i % 16 == 14: p.d('zil', i * 4 + 1, .4)
    for o, v in ((0, .75), (64, .9)):
        p.ezgi('korno', o, 'D4:3 F4:1 | E4:2 D4:2 | F4:3 D4:1 | E4:4 | D4:3 A4:1 | G4:1 F4:1 E4:1 D4:1 | A#3:2 D4:2 | C#4:4 | D4:2 F4:2 | E4:2 G4:2 | F4:3 E4:1 | F4:2 A4:2 | A#4:3 A4:1 | F4:2 D4:2 | E4:4 | C#4:3 -:1', v, .5)
    p.ezgi('keman', 64, 'D5:4 | A5:4 | F5:4 | G5:4 | F5:2 E5:2 | D5:4 | D5:2 G5:2 | E5:4 | F5:4 | G5:4 | A5:4 | C6:4 | A#5:4 | F5:2 D5:2 | E5:4 | C#5:4', .8, .5); p.d('gong', 0, .3); p.d('gong', 64, .4); p.bitir('m_boss', -18, .35)
def sahil():  # liman ve kıyı: on ikilik salınım, arp dalga gibi iner çıkar
    p = Parca(80, 16); P = 'D3 A3 F4|C3 G3 E4|F3 A3 C4|C3 G3 E4|D3 A3 F4|A2 E3 C4|A#2 F3 D4|C3 G3 E4|F3 C4 A4|C3 G3 E4|G3 A#3 D4|D3 A3 F4|A#2 F3 D4|F3 A3 C4|C3 G3 E4|D3 A3 F4'.split('|'); B = 'D2 C2 F2 C2 D2 A1 A#1 C2 F2 C2 G1 D2 A#1 F1 C2 D2'.split(); U = 1 / 3
    for i in range(16):
        a = [midi(x) for x in P[i].split()]; seq = [a[0], a[1], a[2], a[1] + 12, a[2], a[1], a[0] + 12, a[2], a[1] + 12, a[2], a[1], a[0] + 12]
        for j, m in enumerate(seq): j % 3 != 1 or i % 2 == 0 or j > 5 or p.n('arp', m, i * 4 + j * U, 1.6, .6 if j % 6 == 0 else .4, .45); (j % 3 != 1 or i % 2) and p.n('arp', m, i * 4 + j * U, 1.6, .55 if j % 6 == 0 else .36, .45)
        p.n('bas', B[i], i * 4, 3.9, .32, .4); p.n('cello', a[0], i * 4, 4, .28, .6); p.n('viyola', a[1], i * 4, 4, .28, .6); i >= 8 and p.n('keman', a[2], i * 4, 4, .24, .7); i % 2 == 0 and p.n('cpizz', B[i], i * 4, 1, .45, .3); p.n('cpizz', a[0], i * 4 + 2, .8, .3, .3)
        i > 3 and p.d('el2', i * 4 + 2 * U, .14); i > 3 and p.d('el2', i * 4 + 2, .2); i % 4 == 0 and p.d('kosy', i * 4, .22, .7)
    p.ezgi('flut', 0, 'D5:1.667 E5:.333 F5:1.333 D5:.667 | E5:1.667 D5:.333 C5:2 | A4:1.333 C5:.667 F5:1.333 E5:.667 | G5:2.667 -:1.333', .5, .8); p.ezgi('flut', 16, 'F5:1.667 E5:.333 D5:1.333 A4:.667 | C5:1.667 B4:.333 A4:2 | D5:1.333 F5:.667 A5:1.333 F5:.667 | G5:2 E5:1 -:1', .55, .8)
    p.ezgi('korno', 32, 'A3:3 C4:1 | E4:3 D4:1 | A#3:2 D4:2 | A3:4', .35, .8); p.ezgi('keman', 48, 'D5:1.667 F5:.333 A#5:1.333 A5:.667 | A5:1.667 G5:.333 F5:2 | E5:1.333 G5:.667 C5:1.333 E5:.667 | D5:3 -:1', .42, .8); p.bitir('m_sahil', -20.5, .6)
def saz():  # sazlık: alçak nabız, uzak korno, arada kalan flüt
    p = Parca(64, 14); P = 'A2 E3 C4|A2 E3 C4|A#2 F3 D4|A2 E3 C4|F2 C3 A3|G2 D3 A#3|D3 A3 F4|E3 B3 D4|A2 E3 C4|C3 G3 D#4|A#2 F3 D4|F2 C3 A3|D3 A3 F4|E3 A3 B3'.split('|'); B = 'A1 A1 A#1 A1 F1 G1 D1 E1 A1 C2 A#1 F1 D1 E1'.split()
    for i in range(14):
        a = [midi(x) for x in P[i].split()]; b = midi(B[i]); p.n('bas', B[i], i * 4, 4, .4, .6); p.n('viyola', a[1], i * 4, 4, .28, .8); p.n('cello', a[0], i * 4, 4, .3, .7); i % 2 and p.n('titrek', a[2] + 12, i * 4, 4, .2, .9); i % 2 == 0 and p.n('ctitrek', a[1], i * 4, 4, .2, .8)
        for j, m, v in ((0, b + 12, .6), (1.5, b + 24, .35), (2.5, b + 19, .3), (3.5, a[2], .35 if i % 2 else 0)): v and p.n('cpizz', m, i * 4 + j, 1, v, .55)
        p.n('arp', a[2] + 12, i * 4 + (1 if i % 2 else 2), 3, .32, .9); p.d('kosy', i * 4, .3, .7); p.d('el2', i * 4 + 1.5, .16, .7); i % 4 == 3 and p.d('timy', i * 4 + 3, .22, .8)
    p.ezgi('korno', 4, 'E4:3 D4:1 | F4:2 D4:2 | E4:4', .32, 1); p.ezgi('flut', 16, 'C5:1.5 A4:.5 F4:2 | D5:1.5 C5:.5 A#4:2 | A4:4', .42, .9); p.ezgi('cello', 32, 'E4:2 C4:2 | D#4:3 C4:1 | D4:2 F4:2 | C4:4', .4, .8); p.ezgi('flut', 48, 'F5:1.5 E5:.5 D5:2 | E5:3 -:1', .4, .95); p.bitir('m_saz', -21, .75)
def camova():  # cam bozkır ve kristal toprak: açık beşliler, zil, uzun yaylılar
    p = Parca(72, 16); P = 'E3 B3 G#4|F#3 B3 A#4|E3 B3 G#4|C#3 G#3 E4|A2 E3 C#4|F#3 C#4 A#4|G#3 B3 D#4|B2 F#3 D#4|E3 B3 G#4|F#3 B3 A#4|C#3 G#3 E4|A2 E3 B3|F#3 A3 C#4|G#3 B3 E4|A2 E3 C#4|B2 F#3 E4'.split('|'); B = 'E1 E1 E1 C#2 A1 F#1 G#1 B1 E1 E1 C#2 A1 F#1 G#1 A1 B1'.split()
    for i in range(16):
        a = [midi(x) for x in P[i].split()]; p.n('bas', B[i], i * 4, 4, .26, .7); p.n('cello', a[0], i * 4, 4, .24, .8); p.n('viyola', a[1], i * 4, 4, .26, .8); p.n('titrek', a[2] + (12 if i % 4 == 2 else 0), i * 4, 4, .2, .9)
        for j, m in enumerate((a[0], a[1], a[2], a[1] + 12, a[2] + 12, a[2], a[1] + 12, a[1])): (i + j) % 5 != 4 and p.n('arp', m, i * 4 + j * .5, 2.4, .4 if j % 4 else .52, .75)
        for j, m in ((0, a[2] + 24), (1.5, a[1] + 24), (3, a[2] + 12)) if i % 2 == 0 else ((2.5, a[1] + 36 if a[1] < 55 else a[1] + 24),): p.n('can', m, i * 4 + j, 2.4, .3, 1)
    p.ezgi('keman', 8, 'B4:3 G#4:1 | E5:4 | C#5:2 E5:2 | F#5:4', .34, .95); p.ezgi('flut', 32, 'G#5:1.5 F#5:.5 E5:2 | A#5:2 F#5:2 | G#5:1.5 E5:.5 C#5:2 | B4:3 -:1', .42, .95); p.ezgi('korno', 48, 'A3:2 C#4:2 | B3:4 | C#4:2 E4:2 | F#4:3 -:1', .3, 1); p.bitir('m_cam', -21, .75)
ALL = {'village': koy, 'calm': orman, 'wild': yaban, 'dark': karanlik, 'mystic': kristal, 'boss': boss, 'sahil': sahil, 'saz': saz, 'cam': camova}
for k in sys.argv[4:] or ALL: ALL[k]()
