# Zırhın yansıma göğü (doku/cevre.png) ve işleme desenleri (doku/isleme.webp). İkisi de burada hesapla çizilir, dış kaynak yoktur.
# isleme: kırmızı kıvrık dal deseni (döşenir), yeşil dört arma (2x2), mavi kumaş deseni (döşenir). Değer kenara uzaklıktır: 0.5 çizginin sınırı
import numpy as np, sys, os
from PIL import Image, ImageDraw, ImageFilter
K = os.path.join(os.path.dirname(__file__), '../../doku/')
# --- Gök: keskin ufuk, bulut şeritleri, güneş; metal parlak ve koyu yüzleri birlikte gösterir ---
W, H = 256, 128; esk = np.asarray(Image.open(K + 'cevre.png').convert('RGB').resize((W, H))).astype(float) / 255; hedef = (esk ** 2 * 5.1 + .13)
yu, xu = np.mgrid[0:H, 0:W]; th = (yu + .5) / H * np.pi; ph = (xu + .5) / W * 2 * np.pi; y = np.cos(th); rng = np.random.default_rng(4)
def yum(a, b, v): v = np.clip((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v)
gok = np.stack([.42 + 1.25 * (1 - np.clip(y, 0, 1)) ** 4, .56 + 1.12 * (1 - np.clip(y, 0, 1)) ** 4, .86 + .7 * (1 - np.clip(y, 0, 1)) ** 4], -1)
bul = np.zeros((H, W))
for (e, g, a, w, u) in [(.62, .10, 1.0, 1.5, .5), (.36, .06, 3.1, 1.9, .9), (.72, .12, 4.4, 1.2, .8), (.24, .045, 5.4, 1.0, 1.), (.2, .05, 1.6, .9, .8)]:
    d = np.angle(np.exp(1j * (ph - a))); bul = np.maximum(bul, u * np.exp(-((y - e - .05 * np.sin(ph * 5)) / g) ** 2) * yum(w, w * .55, abs(d)))
gok += bul[..., None] * np.array([2.3, 2.15, 1.95])
sd = np.array([np.cos(.9) * .75, .66, np.sin(.9) * .75]); v = np.stack([np.sin(th) * -np.cos(ph), y, np.sin(th) * -np.sin(ph)], -1); cs = (v * sd / np.linalg.norm(sd)).sum(-1); gok += (np.exp((cs - 1) * 60) * 4 + np.exp((cs - 1) * 9) * .7)[..., None] * np.array([1, .9, .68])
yer = np.stack([.24 + .3 * (1 + y) ** 3, .215 + .24 * (1 + y) ** 3, .175 + .16 * (1 + y) ** 3], -1); tepe = .05 + .05 * np.sin(ph * 3 + 1) + .035 * np.sin(ph * 7) + .02 * np.sin(ph * 17)
c = np.where((y > tepe)[..., None], gok, np.where((y > 0)[..., None], np.array([.13, .16, .14]), yer))
A = np.sin(th)[..., None]; c *= (hedef * A).sum() / (c * A).sum() * 1.12
Image.fromarray((np.sqrt(np.clip((c - .13) / 5.1, 0, 1)) * 255).astype('uint8')).save(K + 'cevre.png')
# --- Desenler ---
def uzak(m, r):  # çizimden yumuşak kenar alanı
    from scipy.ndimage import distance_transform_edt as E
    return np.clip(.5 + (E(m) - E(~m)) / (2 * r), 0, 1)
N, S = 256, 4
def doseme(ciz):
    n = N * S; im = Image.new('L', (n * 3, n * 3)); d = ImageDraw.Draw(im)
    for a in range(-1, 4):
        for b in range(-1, 4): ciz(d, a * n, b * n, n)
    return np.asarray(im) > 127
def egri(d, P, w0, w1):
    P = np.array(P); 
    for i in range(len(P)):
        u = i / (len(P) - 1); r = w0 + (w1 - w0) * u; d.ellipse([P[i][0] - r, P[i][1] - r, P[i][0] + r, P[i][1] + r], fill=255)
def sarmal(d, x, y, r, a0, yon, tur, w):
    egri(d, [(x + np.cos(a0 + yon * t * tur * 2 * np.pi) * r * (1 - t) ** .8, y + np.sin(a0 + yon * t * tur * 2 * np.pi) * r * (1 - t) ** .8) for t in np.linspace(0, .93, 260)], w, w * .55); 
    q = .93; X = x; Y = y; d.ellipse([X - w * 1.5, Y - w * 1.5, X + w * 1.5, Y + w * 1.5], fill=255)
def yaprak(d, x, y, a, l, g):
    t = np.linspace(0, 1, 24); s = np.sin(t * np.pi) ** .8 * g; ca, sa = np.cos(a), np.sin(a); L = [(x + ca * l * u - sa * v, y + sa * l * u + ca * v) for u, v in zip(t, s)] + [(x + ca * l * u + sa * v, y + sa * l * u - ca * v) for u, v in zip(t[::-1], s[::-1])]; d.polygon(L, fill=255)
def dal(d, ox, oy, n):  # yan yana iki asma: dalgalı sap, her kıvrımında sarmal ve yapraklar
    w = n * .0115
    for r, f in ((.25, 1), (.75, -1)):
        y0 = oy + r * n; Y = lambda u: y0 + f * np.sin(u * 2 * np.pi) * n * .13
        egri(d, [(ox + u * n, Y(u)) for u in np.linspace(0, 1, 500)], w, w)
        for q, g in ((.25, 1), (.75, -1)):
            x, y = ox + q * n, y0 - f * g * n * .035; sarmal(d, x, y, n * .125, (np.pi / 2 if f * g > 0 else -np.pi / 2), f * g, 1.6, w)
            yaprak(d, x, y0 + f * g * n * .13, f * g * np.pi / 2, n * .1, n * .021)
            for t in (-1, 1): yaprak(d, x, y0 + f * g * n * .13, f * g * np.pi / 2 + t * .95, n * .085, n * .017)
        for q, g in ((0, 1), (.5, -1)):
            for t in (0, 1): yaprak(d, ox + q * n, y0, f * g * 1.05 + t * np.pi + (np.pi if g < 0 else 0) + .9, n * .12, n * .019)
            c = n * .02; X = ox + q * n; d.ellipse([X - c, y0 - c, X + c, y0 + c], fill=255)
def dama(d, ox, oy, n):
    for (cx, cy) in [(0, 0), (.5, .5)]:
        x, y = ox + cx * n, oy + cy * n
        for i in range(8): yaprak(d, x, y, i * np.pi / 4, n * (.2 if i % 2 == 0 else .13), n * (.036 if i % 2 == 0 else .026))
    for (cx, cy) in [(.5, 0), (0, .5)]:
        x, y = ox + cx * n, oy + cy * n; r = n * .05; d.polygon([(x, y - r * 1.6), (x + r, y), (x, y + r * 1.6), (x - r, y)], fill=255)
def orta(m, r): n = N * S; e = uzak(m, r); return np.asarray(Image.fromarray((e[n:2 * n, n:2 * n] * 255).astype('uint8')).resize((N, N), Image.BOX))
R, B = orta(doseme(dal), 7), orta(doseme(dama), 12)
def arma(ciz):
    n = N * S; im = Image.new('L', (n, n)); ciz(ImageDraw.Draw(im), n); return np.asarray(Image.fromarray((uzak(np.asarray(im) > 127, 22) * 255).astype('uint8')).resize((N, N), Image.BOX))
P_ = lambda d, L, n, f=255: d.polygon([(x * n, y * n) for x, y in L], fill=f)
def hale(d, n, r0, r1, f=255): d.ellipse([n * (.5 - r1), n * (.5 - r1), n * (.5 + r1), n * (.5 + r1)], fill=f); d.ellipse([n * (.5 - r0), n * (.5 - r0), n * (.5 + r0), n * (.5 + r0)], fill=0)
def kristal(d, n):  # Asterra arması: kristal, iki dal
    P_(d, [(.5, .08), (.63, .36), (.5, .8), (.37, .36)], n); P_(d, [(.5, .16), (.515, .36), (.5, .68), (.485, .36)], n, 0); P_(d, [(.37, .345), (.63, .345), (.63, .365), (.37, .365)], n, 0)
    for s in (-1, 1):
        egri(d, [(n * (.5 + s * (.05 + .34 * np.sin(t * 2.2))), n * (.9 - .62 * t)) for t in np.linspace(0, 1, 200)], n * .014, n * .008)
        for i in range(6): t = .16 + i * .15; x = n * (.5 + s * (.05 + .34 * np.sin(t * 2.2))); y = n * (.9 - .62 * t); [yaprak(d, x, y, -np.pi / 2 + s * q, n * .12, n * .02) for q in (.95, -.35)]
def gunes(d, n):
    for i in range(14): a = i / 14 * 2 * np.pi - np.pi / 2; l = .44 if i % 2 == 0 else .35; w = .1; P_(d, [(.5 + np.cos(a - w) * .24, .5 + np.sin(a - w) * .24), (.5 + np.cos(a) * l, .5 + np.sin(a) * l), (.5 + np.cos(a + w) * .24, .5 + np.sin(a + w) * .24)], n)
    hale(d, n, .165, .205); [yaprak(d, n * .5, n * .5, i * np.pi / 2 - np.pi / 2, n * .15, n * .035) for i in range(4)]
def alev(d, n):
    def dil(x, h, w, e): P_(d, [(x + e * np.sin(t * 3.1) * .06 * t + s * w * np.sin(np.pi * min(1, .18 + t * .82)) ** .9 * (1 - t) ** .35, .86 - t * h) for s, T in ((-1, np.linspace(0, 1, 40)), (1, np.linspace(1, 0, 40))) for t in T], n)
    dil(.5, .78, .17, 1); dil(.32, .5, .1, -1); dil(.68, .52, .1, 1.4); P_(d, [(.5 + s * .07 * np.sin(np.pi * t) * (1 - t) ** .3, .8 - t * .42) for s, T in ((-1, np.linspace(0, 1, 30)), (1, np.linspace(1, 0, 30))) for t in T], n, 0)
def ay(d, n):
    d.ellipse([n * .1, n * .12, n * .82, n * .84], fill=255); d.ellipse([n * .27, n * .08, n * .93, n * .74], fill=0)
    for (x, y, r) in [(.6, .4, .17), (.8, .68, .07), (.42, .62, .05)]: P_(d, [(x + np.cos(i * np.pi / 4 - np.pi / 2) * r * (1 if i % 2 == 0 else .28), y + np.sin(i * np.pi / 4 - np.pi / 2) * r * (1 if i % 2 == 0 else .28)) for i in range(8)], n)
G = np.vstack([np.hstack([arma(kristal), arma(gunes)]), np.hstack([arma(alev), arma(ay)])])
o = np.zeros((512, 512, 3), 'uint8'); o[..., 0] = np.tile(R, (2, 2)); o[..., 1] = G; o[..., 2] = np.tile(B, (2, 2))
Image.fromarray(o).save(K + 'isleme.webp', lossless=True, quality=100); print(os.path.getsize(K + 'isleme.webp'), os.path.getsize(K + 'cevre.png'))
on = Image.new('RGB', (1536 + 256, 512)); [on.paste(Image.fromarray(o[..., i]).convert('RGB'), (512 * i, 0)) for i in range(3)]; on.paste(Image.open(K + 'cevre.png'), (1536, 0)); on.resize((1344, 384)).save('/tmp/mob/i.jpg')
