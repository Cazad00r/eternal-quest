# Poly Haven (CC0) dokularını oyunun tek sayfalık doku atlasına çevirir.
# Kullanım: python3 paketle.py <kaynak klasörü>. Kaynakta her doku için <ad>_diff.jpg, _disp.jpg, _ao.jpg, _nor_gl.jpg (1K) durur.
# Renk, dokunun kendi ortalamasına bölünür (oyun içinde bölge rengiyle boyanır); kabartmanın ışığı ve kuytular renge işlenir,
# böylece telefonda ek doku okuması gerekmez. Yükseklik, iki yüzeyin birbirine karışmasında kullanılır.
import sys, os
import numpy as np
from PIL import Image, ImageFilter
KATMAN = [  # ad, ışık (z: yatay zemin, d: duvar), kabartma gücü, renk oynaklığı
    ('leafy_grass', 'z', .55, .3), ('forest_leaves_02', 'z', .8, .6), ('dry_ground_rocks', 'z', 1, .8), ('rock_face_03', 'd', 1, .6), ('coast_sand_01', 'z', 1, .7), ('snow_02', 'z', .3, .5),
    ('burned_ground_01', 'z', 1, .6), ('cobblestone_floor_04', 'z', 1, .8), ('leaves_forest_ground', 'z', .7, .8), ('rough_wood', 'd', 1, .6), ('pine_bark', 'd', 1, .4), ('concrete_wall_003', 'd', 1, .5),
    ('old_stone_wall', 'd', 1, .8), ('clay_roof_tiles_03', 'd', 1, .45), ('reed_roof_03', 'd', 1, .5), ('caban', 'd', .8, .1)]
S, H, N = 512, 256, 4
kaynak, cik = sys.argv[1], os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../doku')
def ac(ad, m, s, mod='RGB'):
    a = np.asarray(Image.open(f'{kaynak}/{ad}_{m}.jpg').convert(mod))
    if ad == 'reed_roof_03': a = sar(a.astype(np.float32)).clip(0, 255).astype(np.uint8)
    return np.asarray(Image.fromarray(a).resize((s, s), Image.LANCZOS), dtype=np.float32) / 255
def sar(a):  # saz çatının üst mahyasını atar, kalan bölüm dikişsiz tekrar etsin diye uçlarını birbirine geçirir
    h = a.shape[0]; b = a[int(h * .36):]; k = int(h * .1); w = np.linspace(0, 1, k).reshape([-1] + [1] * (a.ndim - 1)); b = np.concatenate([b[:k] * w + b[-k:] * (1 - w), b[k:-k]]); return np.asarray(b)
def bulanik(a, r):  # kenarları sarmalayan bulanıklaştırma
    im = Image.fromarray(np.clip(np.tile(a, (3, 3)) * 255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r)); s = a.shape[0]
    return np.asarray(im, dtype=np.float32)[s:2 * s, s:2 * s] / 255
renk, yuk, ort = Image.new('RGB', (S * N, S * N)), Image.new('L', (H * N, H * N)), []
for i, (ad, tur, g, kr) in enumerate(KATMAN):
    c = ac(ad, 'diff', S) ** 2.2; ao = ac(ad, 'ao', S, 'L'); n = ac(ad, 'nor_gl', S) * 2 - 1; n /= np.maximum(1e-3, np.linalg.norm(n, axis=2, keepdims=True))
    L = np.array([-14, 7.5, 20.]) if tur == 'z' else np.array([-.45, .7, 1.]); L = L / np.linalg.norm(L)
    isik = np.clip((n * L).sum(2), 0, 1) / L[2]; isik = 1 + (isik - isik.mean()) * g; c = c * (np.clip(isik, .25, 2.2) * (.35 + .65 * ao))[..., None]
    lum = c @ np.array([.2126, .7152, .0722]); genis = np.maximum(.02, bulanik(np.sqrt(lum), 70)) ** 2; c = c * (genis.mean() / genis)[..., None] ** .7  # uzaktan tekrar eden lekeleri siler
    m = c.reshape(-1, 3).mean(0); ort.append([round(float(v), 3) for v in m]); r = c / m; l2 = (r @ np.array([.2126, .7152, .0722]))[..., None]; r = l2 + (r - l2) * kr
    k = Image.fromarray((np.sqrt(np.clip(r / 4, 0, 1)) * 255 + .5).astype(np.uint8)); renk.paste(k, (i % N * S, i // N * S))
    d = ac(ad, 'disp', H, 'L'); lo, hi = np.percentile(d, 2), np.percentile(d, 98); yuk.paste(Image.fromarray((np.clip((d - lo) / max(1e-3, hi - lo), 0, 1) * 255).astype(np.uint8)), (i % N * H, i // N * H))
renk.save(f'{cik}/yuzey.webp', quality=80, method=6); yuk.save(f'{cik}/yukseklik.webp', quality=70, method=6)
print('ORT =', ort); print([os.path.getsize(f'{cik}/{f}') // 1024 for f in ('yuzey.webp', 'yukseklik.webp')], 'KB')
