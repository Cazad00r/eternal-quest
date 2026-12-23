#!/usr/bin/env python3
"""Ses bankalarını üretir: tarif.txt'deki gerçek kayıtları keser, katmanlar, dengeler ve MP3 bankalarına dizer.
Kullanım: python yap.py <oculus-ogg> <mod-sounds> <free-sfx-library> <vsco-2-ce> <çıktı klasörü> [silah ve büyü kayıtları klasörü]
Yalnız birkaç banka: BANKA=silah,cekirdek python yap.py ..."""
import sys, os, re, glob, json, subprocess, numpy as np, soundfile as sf
from scipy.signal import butter, sosfiltfilt, resample_poly
from fractions import Fraction
OC, MS, FS, VS, OUT = sys.argv[1:6]; YENI = sys.argv[6] if len(sys.argv) > 6 else ''; BANKA = [b for b in os.environ.get('BANKA', '').split(',') if b]; HERE = os.path.dirname(os.path.abspath(__file__)); SR = 44100
LV = FS + '/sounds/lavender-cc0-sounds/'; K = LV + 'kenney_rpgaudio'
DIRS = {'C': [LV + '80-CC0-creature-SFX', LV + '80-CC0-creature-sfx-2'], 'R': [LV + '80-CC0-RPG-SFX'], 'W': [LV + '100-CC0-wood-metal-SFX'], 'B': [LV + '75-cc0-breaking-falling-hit-sfx'], 'S': [LV + '40-cc0-water-splash-slime-sfx'],
        'K': [K], 'I': [LV + 'kenney_impactsounds'], 'N': [LV + 'Micro Pack - Kitchen Knives'], 'G': [LV + 'Micro Pack - Organic Wooshes'], 'E': [LV + 'Micro Pack - CaptSubtle - Melon'], 'A': [LV + 'MissLavs Sounds'],
        'P': [FS + '/sounds/stargate-sample-pack/karoryfer/percussion'], 'T': [FS + '/sounds/stargate-sample-pack/karoryfer/percussion', FS + '/sounds/stargate-sample-pack/sgossner/VCSO-2-CE/Percussion'], 'M': [MS + '/sounds'], 'X': [VS + '/Strings/Cello Section/pizzT'], 'O': [OC]}
DIRS.update({'Q': [YENI + '/rn/ccby/thesoundrack'], 'Z': [YENI + '/rn/ccby/leohpaz'], 'F': [YENI + '/rn/ccby/will_leamon'], 'U': [YENI + '/rn/cc0', YENI + '/rn/ccby/qubodup', YENI + '/rn/ccby/bart'], 'V': [YENI + '/snm'], 'Y': [YENI + '/snmi'], 'J': [YENI + '/jsw']} if YENI else {})
IDX = {}
for k, ds in DIRS.items():
    for d in ds:
        for p in glob.glob(d + '/**/*', recursive=True):
            b, e = os.path.splitext(os.path.basename(p))
            if e.lower() in ('.ogg', '.wav', '.flac', '.mp3'): IDX.setdefault(k, {}).setdefault(b.replace(' ', '_'), p)
def find(k, n):
    I = IDX[k]
    if k == 'M': n = 'sounds_' + n
    if k == 'B': n = 'bfh1_' + n
    if k == 'O':
        b, v = n.rsplit('.', 1); pat = re.compile(r'(^|_)' + re.escape(b) + r'_(OS|LOOP)_0?' + v + '$'); c = [x for x in I if pat.search(x)]
        if len(c) != 1: raise SystemExit(f'O:{n} -> {c}')
        return I[c[0]]
    if n not in I: raise SystemExit(f'yok {k}:{n}')
    return I[n]
CACHE = {}
def load(p):
    if p not in CACHE:
        x, sr = sf.read(p, dtype='float64'); x = x.mean(1) if x.ndim > 1 else x
        if sr != SR: f = Fraction(SR, sr); x = resample_poly(x, f.numerator, f.denominator)
        CACHE[p] = x
    return CACHE[p]
def filt(x, f, t): return sosfiltfilt(butter(2, min(f, SR * .45), t, fs=SR, output='sos'), x)
def rms(x, w=.05): n = int(SR * w); x = np.pad(x, (0, max(0, n - len(x)))); c = np.cumsum(np.concatenate([[0], x * x])); return np.sqrt(np.max(c[n:] - c[:-n]) / n + 1e-12)
def layer(s):
    s = s.split(); k, n = s[0].split(':'); x = load(find(k, n)).copy(); o = {}
    for a in s[1:]:
        m = re.fullmatch(r'([adpgthlfi])(-?[\d.]+)', a)
        if not m: raise SystemExit('bozuk seçenek ' + a + ' / ' + ' '.join(s))
        o[m[1]] = float(m[2])
    if 'a' in o: x = x[int(o['a'] * SR):]
    else:  # baştaki sessizliği at
        e = np.abs(x); i = np.argmax(e > e.max() * .02); x = x[max(0, i - int(.004 * SR)):]
    if 'd' in o: x = x[:int(o['d'] * SR)]
    e = np.abs(x); j = len(e) - np.argmax(e[::-1] > e.max() * .006); x = x[:j]
    if o.get('p', 1) != 1:  # kayıt hızı: perde ve süre birlikte değişir, doğal kalır
        f = Fraction(1 / o['p']).limit_denominator(60); x = resample_poly(x, f.numerator, f.denominator)
    x = filt(x, max(45, o.get('h', 45)), 'high')
    if 'l' in o: x = filt(x, o['l'], 'low')
    x /= rms(x); x *= 10 ** (o.get('g', 0) / 20)
    fi, fo = int(max(.002, o.get('i', 0)) * SR), int(min(len(x) / SR * .9, o.get('f', min(.12, len(x) / SR * .3))) * SR)
    x[:fi] *= np.linspace(0, 1, fi); x[-fo:] *= np.linspace(1, 0, fo) ** 1.6
    return np.concatenate([np.zeros(int(o.get('t', 0) * SR)), x])
def build(v):
    L = [layer(a) for a in v.split(' & ')]; y = np.zeros(max(map(len, L)))
    for a in L: y[:len(a)] += a
    return y
def level(y, db):  # aynı hedef düzey, tepe -1 dB'yi aşmaz (yumuşak sınırlama)
    y = y / rms(y) * 10 ** (db / 20); pk = np.abs(y).max(); c = 10 ** (-1.5 / 20)
    if pk > c * .8: t = c * .7; a = np.abs(y); y = np.where(a > t, np.sign(y) * (t + (c - t) * np.tanh((a - t) / (c - t))), y)
    return y
def main():
    os.makedirs(OUT, exist_ok=True); banks, cur = {}, None
    for ln in open(os.environ.get('TARIF', HERE + '/tarif.txt'), encoding='utf8'):
        ln = ln.split('#')[0].strip()
        if not ln: continue
        if ln[0] == '[': cur = banks.setdefault(ln[1:-1], []); continue
        n, db, rest = ln.split(None, 2)
        if '.' in n and n[1] != '.': cur = banks.setdefault('c_' + n.split('.')[0], [])  # her yaratık ailesi ayrı dosya: yalnız yakında olan açılır
        elif n[1] == '.': cur = banks.setdefault('koy', [])
        cur.append((n, float(db), [v.strip() for v in rest.split('|')]))
    out = {}
    for b, L in banks.items():
        if not L or (BANKA and b not in BANKA): continue
        if b == 'dongu':  # kesintisiz döngü: baş ve son 1 sn kaynaşır, iki uca .15 sn tekrar eklenir (MP3 gecikmesi duyulmaz)
            out[b] = {}
            for n, db, V in L:
                m = re.fullmatch(r'(\w):(\S+) a([\d.]+) d([\d.]+)', V[0]); x = load(find(m[1], m[2])); a, d = int(float(m[3]) * SR), int(float(m[4]) * SR); d = min(d, len(x) - a - SR); y = filt(x[a:a + d + SR], 60, 'high'); r = np.linspace(0, np.pi / 2, SR)
                y[:SR] = y[:SR] * np.sin(r) + y[d:d + SR] * np.cos(r); y = y[:d]; y *= 10 ** (-20 / 20) / np.sqrt(np.mean(y * y)); y = np.clip(y, -.95, .95); e = int(.15 * SR); y = np.concatenate([y[-e:], y, y[:e]]); sf.write('/tmp/d.wav', y, SR)
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/d.wav', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '64k', f'{OUT}/d_{n}.mp3'], check=True); out[b][n] = [round(10 ** ((db + 20) / 20), 3), round(d / SR, 4)]; print('d_' + n, round(d / SR, 1), 's', os.path.getsize(f'{OUT}/d_{n}.mp3') // 1024, 'KB')
            continue
        gap = np.zeros(int(.06 * SR)); click = np.zeros(int(.1 * SR)); click[int(.05 * SR)] = .9; click[int(.05 * SR) + 1] = -.9
        parts, t, ix = [click, gap], len(click) + len(gap), {}
        for n, db, V in L:
            for v in V:
                # düzey bankaya -12 dB'de yazılır, gerçek düzey dizinde tutulur: sessiz sesler de temiz kalır
                y = level(build(v), -13); ix.setdefault(n, [round(10 ** ((db + 13) / 20), 3)]).extend([round((t / SR) - .05, 4), round(len(y) / SR, 3)]); parts += [y, gap]; t += len(y) + len(gap)
        x = np.concatenate(parts); w = f'/tmp/{b}.wav'; sf.write(w, x, SR, subtype='PCM_16')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '80k', '-cutoff', '16000', f'{OUT}/{b}.mp3'], check=True); out[b] = ix
        print(b, len(ix), 'ad', sum((len(v) - 1) // 2 for v in ix.values()), 'değişke', round(t / SR, 1), 's', os.path.getsize(f'{OUT}/{b}.mp3') // 1024, 'KB')
    es = json.load(open(f'{OUT}/dizin.json')) if os.path.exists(f'{OUT}/dizin.json') else {}; out = {**(es if BANKA else {k: v for k, v in es.items() if k == 'muzik'}), **out}
    with open(f'{OUT}/dizin.json', 'w') as f: json.dump(out, f, separators=(',', ':'))
if __name__ == '__main__': main()
