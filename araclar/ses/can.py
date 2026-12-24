#!/usr/bin/env python3
"""Çan bankası: gerçek zil ve gong kayıtlarından (VSCO 2 CE, CC0) derin çan (can_b), küçük çan (can_k) ve cam tınısı (cam_t). Kullanım: python can.py <vsco-2-ce> <çıktı klasörü>"""
import sys, json, subprocess, numpy as np, soundfile as sf
from fractions import Fraction
from scipy.signal import resample_poly, butter, sosfiltfilt
VS, OUT = sys.argv[1:3]; SR = 44100; Z = VS + '/Miscellania Raw/Misc 2/NepaleseBells/'
def al(p, hiz, sure, bas=60, ust=None):  # kayıt hızı düşünce perde ve süre birlikte değişir, tını doğal kalır
    x, sr = sf.read(p); x = x.mean(1) if x.ndim > 1 else x; e = np.abs(x); i = np.argmax(e > e.max() * .12); x = x[max(0, i - 40):]
    f = Fraction(SR / sr / hiz).limit_denominator(80); x = resample_poly(x[:int(sure * hiz * sr) + sr // 4], f.numerator, f.denominator)[:int(sure * SR)]
    x = sosfiltfilt(butter(2, bas, 'high', fs=SR, output='sos'), x); x = sosfiltfilt(butter(2, ust, 'low', fs=SR, output='sos'), x) if ust else x
    n = int(sure * SR * .55); x[-n:] *= np.linspace(1, 0, n) ** 1.8; x[:60] *= np.linspace(0, 1, 60); return x / np.abs(x).max()
def kat(*L): y = np.zeros(max(len(x) for x, _ in L)); [y.__iadd__(np.pad(x * g, (0, len(y) - len(x)))) for x, g in L]; return y
gong = VS + '/Percussion/gongHit_f.wav'; a, b, c = Z + 'fx3_short_r02_main.wav', Z + 'fx1_short_r01_main.wav', Z + 'fx1_short_r03_main.wav'
SES = {
    'can_b': (-17, [kat((al(a, p, 4.2, 70), 1), (al(b, p * 1.7, 2.2, 200), .3), (al(gong, .8, 3.4, 60, 900), .28)) for p in (.135, .127)]),
    'can_k': (-20, [kat((al(a, p, 1.9, 200), 1), (al(b, p * .8, 1.1, 400), .35)) for p in (.52, .58)]),
    'cam_t': (-21, [kat((al(b, p, 1.3, 500), 1), (al(c, p * .74, .9, 500), .5)) for p in (.8, .68, .92)]),
}
bos = np.zeros(int(.06 * SR)); tik = np.zeros(int(.1 * SR)); k = int(.05 * SR); tik[k], tik[k + 1] = .9, -.9; parca, t, ix = [tik, bos], len(tik) + len(bos), {}
for ad, (db, L) in SES.items():
    for y in L:
        n = int(.2 * SR); r = np.sqrt(np.max(np.convolve(y * y, np.ones(n) / n, 'valid'))); y = np.tanh(y / r * 10 ** (-13 / 20) * 1.05) / 1.05
        ix.setdefault(ad, [round(10 ** ((db + 13) / 20), 3)]).extend([round(t / SR - .05, 4), round(len(y) / SR, 3)]); parca += [y, bos]; t += len(y) + len(bos)
sf.write('/tmp/can.wav', np.concatenate(parca), SR, subtype='PCM_16')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/can.wav', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '80k', '-cutoff', '16000', f'{OUT}/can.mp3'], check=True)
d = json.load(open(f'{OUT}/dizin.json')); d['can'] = ix; json.dump(d, open(f'{OUT}/dizin.json', 'w'), separators=(',', ':')); print(ix)
