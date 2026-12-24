#!/usr/bin/env python3
"""harita.cjs'nin /tmp/harita içine bıraktığı kareleri birleştirir: doku/harita.webp ve doku/harita-k.webp"""
import os, json
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
from scipy.ndimage import gaussian_filter as blur
YER = os.environ.get('YER'); AD = ('harita-v', 'harita-k-v') if YER else ('harita', 'harita-k')
SIS = (22, 36, 48)  # js/harita.js zeminiyle aynı renk
P = Image.open('/tmp/harita/0_0.png').size[0]; N = 16; im = Image.new('RGB', (P * N, P * N)); d_ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'doku')
for j in range(N):
    for i in range(N): im.paste(Image.open(f'/tmp/harita/{i}_{j}.png').convert('RGB'), (i * P, j * P))
im.save('/tmp/harita-tam.png', compress_level=1); M = np.array(json.load(open('/tmp/harita/maske.json')), np.float32).reshape(480, 480, 2); S, H = M[..., 0] / 10, M[..., 1] / 100
up = lambda a, r=0: np.asarray(Image.fromarray(blur(a.astype(np.float32), r) if r else a.astype(np.float32)).resize(im.size, Image.BICUBIC)); sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
# Kabartma: yamaçların güneşe bakan yüzü açık, öteki yüzü koyu
h = blur(H, 1.6); gy, gx = np.gradient(h); sh = np.clip(1 + (-gx * 0.75 - gy * 0.55) * 0.55 * -1, 0.62, 1.34)
# Dünyanın dışı sise karışır; deniz kıyısı bir süre açık kalır
yy, xx = np.mgrid[0:480, 0:480] - 239.5; rng = np.random.default_rng(7); no = sum(np.asarray(Image.fromarray(rng.random((n, n)).astype(np.float32)).resize((480, 480), Image.BICUBIC)) * w for n, w in ((9, .5), (21, .3), (48, .2))) - .5
sea = up((H < -.6).astype(np.float32), 3) > .5; d = S + no * 26; A = np.where((H < -.6) & (yy > 100), sm(20, 62, d), sm(4, 34, d)); A = A if YER else np.maximum(A, sm(58, 46, np.hypot(xx - 196, yy + 200) + no * 10)); e = 240 - np.maximum(abs(xx), abs(yy)); A = np.maximum(A, sm(26, 3, e + no * 16)); A = up(A, 1.2)[..., None]
B = np.asarray(ImageEnhance.Contrast(im).enhance(1.08), np.float32) * up(sh, .6)[..., None]; fog = np.array(SIS, np.float32) * (1 + up(no, 1)[..., None] * .5 * (1 - A) + up(no, 4)[..., None] * .22 * sm(3, 60, up(e, 0))[..., None]); im = Image.fromarray(np.clip(B * (1 - A) + fog * A, 0, 255).astype(np.uint8)); im = im.filter(ImageFilter.UnsharpMask(1.2, 45, 2))
im.save(f'{d_}/{AD[0]}.webp', quality=78, method=6); im.resize((960, 960), Image.LANCZOS).save(f'{d_}/{AD[1]}.webp', quality=80, method=6)
