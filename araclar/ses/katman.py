#!/usr/bin/env python3
"""Müziğin savaş katmanları: davul ve çello vuruşlarının bankası (savas.mp3) ile boss korosu (m_koro.mp3).
Oyun vuruşları çalan parçanın ölçüsüne göre kendisi dizer. Kullanım: python katman.py <vsco-2-ce> <free-sfx-library> <koro örnekleri> <çıktı>"""
import sys, os, json, subprocess, numpy as np, soundfile as sf
VS, FS, KR, OUT = sys.argv[1:5]; HERE = os.path.dirname(os.path.abspath(__file__)); arg = sys.argv; sys.argv = ['', VS, FS, OUT, 'yok']
src = open(HERE + '/muzik.py', encoding='utf8').read().split('\nALL = ')[0]; ns = {}; exec(compile(src, 'muzik.py', 'exec'), ns)
SR, read, midi, D, Parca, NN = (ns[k] for k in ('SR', 'read', 'midi', 'D', 'Parca', 'NN'))
# ---------- Vuruş bankası ----------
def kes(x, d, db):
    x = x[:int(d * SR)].astype('float64').copy(); n = int(.12 * SR) if d < 1 else int(.5 * SR); x[-n:] *= np.linspace(1, 0, n) ** 1.5; x = x / np.abs(x).max() * 10 ** (db / 20); return x
def yol(k): f = D[k]; return FS + '/sounds/stargate-sample-pack/' + f[2:] if f[:2] == 'F:' else VS + '/' + f
L = [('v_' + k, [kes(read(yol(k)), d, -3)]) for k, d in dict(kos=1.8, kosy=1.5, el=.8, el2=.7, dav=.9, **{'def': .8}, tim=1.8, zil=3.2).items()]
for f, m in (('C1', 36), ('E1', 40), ('G1', 43), ('B1', 47), ('D2', 50)): L.append((f's_{m}', [kes(read(f'{VS}/Strings/Cello Section/spic/spic_{f}_v2_RR{r}.wav'), .5, -3) for r in (1, 2)]))
gap = np.zeros(int(.06 * SR)); click = np.zeros(int(.1 * SR)); click[int(.05 * SR)] = .9; click[int(.05 * SR) + 1] = -.9; parts, t, ix = [click, gap], len(click) + len(gap), {}
for n, V in L:
    for y in V: ix.setdefault(n, [1.0]).extend([round(t / SR - .05, 4), round(len(y) / SR, 3)]); parts += [y, gap]; t += len(y) + len(gap)
sf.write('/tmp/savas.wav', np.concatenate(parts), SR); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/savas.wav', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '80k', '-cutoff', '16000', f'{OUT}/savas.mp3'], check=True)
# ---------- Koro ----------
AD = {1: 'Db', 3: 'Eb', 6: 'Gb', 8: 'Ab', 10: 'Bb'}; KC = {}
def ornek(k, m):  # en yakın kayıt, en çok iki yarım ses kaydırılır
    for q in sorted(range(m - 2, m + 3), key=lambda a: abs(a - m)):
        p = f'{KR}/{k}-{AD.get(q % 12, NN[q % 12])}{q // 12 - 1}.mp3'
        if os.path.exists(p) and os.path.getsize(p) > 5000:
            if p not in KC: x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, 'f4'); i = int(np.argmax(np.abs(x) > .002)); KC[p] = x[i:] / np.sqrt(np.mean(x[SR // 2:2 * SR] ** 2)) * .12
            return KC[p], q
    raise SystemExit(f'{k} {m} yok')
p = Parca(132, 16); P = ['D3 F3 A3', 'D3 F3 A3', 'A#2 D3 F3', 'C3 E3 G3', 'D3 F3 A3', 'D3 F3 A3', 'G2 A#2 D3', 'A2 C#3 E3', 'A#2 D3 F3', 'C3 E3 G3', 'D3 F3 A3', 'F3 A3 C4', 'G3 A#3 D4', 'A#2 D3 F3', 'A2 D3 E3', 'A2 C#3 E3']
from scipy.signal import resample_poly
from fractions import Fraction
def ses(k, m, at, dur, v, pan, wet=.55):
    x, q = ornek(k, m); f = Fraction(2 ** ((q - m) / 12)).limit_denominator(90) if q != m else None; x = resample_poly(x, f.numerator, f.denominator) if f else x
    n = int((dur * p.q + .35) * SR); x = x[:n].copy(); a, r = int(.05 * SR), int(.35 * SR); x[:a] *= np.linspace(0, 1, a); x[-min(r, len(x)):] *= np.linspace(1, 0, min(r, len(x))) ** 1.4; e = np.ones(len(x)); g = int(.3 * SR); e[:g] = np.linspace(1.35, 1, min(g, len(x))); p.mix((x * e[:len(x)] * v).astype('f4'), at * p.q - .13, pan, wet)
for i, c in enumerate(P):
    a = [midi(q) for q in c.split()]
    for at, d in ((i * 4, 3), (i * 4 + 3, 1)) if i % 2 == 0 else ((i * 4, 1.5), (i * 4 + 1.5, 2.5)):  # vurgulu söyleyiş
        for j, m in enumerate(a): ses('choir_aahs', m + 12, at, d, .8, (-.5, .45, -.15)[j]); ses('voice_oohs', m, at, d, .7, (.3, -.3, .5)[j])
        ses('choir_aahs', a[0], at, d, .9, .1)
at = 0
for q in 'A4:4 D5:4 F5:4 E5:2 C5:2 D5:4 F5:4 D5:2 A#4:2 C#5:4 D5:4 E5:4 F5:2 E5:2 C5:4 D5:4 F5:2 D5:2 E5:4 E5:4'.split(): m, d = q.split(':'); ses('choir_aahs', midi(m), at, float(d), 1.15, 0, .7); at += float(d)
p.bitir('m_koro', -19, .45)
y, _ = sf.read('/tmp/m_koro.wav'); print('koro', len(y) / SR, 'banka', round(t / SR, 1), os.path.getsize(f'{OUT}/savas.mp3') // 1024, 'KB')
j = json.load(open(f'{OUT}/dizin.json')); j['savas'] = ix; json.dump(j, open(f'{OUT}/dizin.json', 'w'), separators=(',', ':'))
