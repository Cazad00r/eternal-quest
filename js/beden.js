// Yeni karakter bedeni: gerçek ölçülü iskelet, hareket kaydından gelen yürüyüş ve dövüş, üstünde parça parça zırh.
// Eski eklemler (models.js) oyunun kurallarını taşımayı sürdürür; burası her karede onlardan ve hareket kayıtlarından yeni bedenin duruşunu kurar.
// Beden Microsoft Rocketbox (MIT), hareketler Rocketbox, Quaternius (CC0) ve CMU arşivinden; araçları araclar/karakter altındadır.
import * as UF from './ufalt.js';
import * as T from '../vendor/three.module.min.js';
import { ac, get, kapla, M as MODEL, YENI } from './model.js';
import { acHareket } from './paket.js';
import { kitMat, basMat, ekDoku } from './kumas.js';
import { secim } from './zirh.js';
import { susle, nadir, genis, kademe } from './sus.js';
import { kur } from './hareket.js';
const { sin, cos, min, max, abs, sqrt, acos, hypot, exp, round, PI, floor, atan2 } = Math, TAU = PI * 2, NB = 22;
export const YM = {}; let HK = null, BSL = null;
// Kemik sırası hareket dosyasındakiyle aynıdır. Köprücük kemikleri göğse bağlanır
const [PEL, SP, SP1, SP2, BOY, BAS, LKO, LUA, LFA, LHA, RKO, RUA, RFA, RHA, LTH, LCA, LFO, LTO, RTH, RCA, RFO, RTO] = Array.from({ length: NB }, (_, i) => i), PAR = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20];
const KOLR = [RKO, RUA, RFA, RHA], KOLL = [LKO, LUA, LFA, LHA], ALT = [PEL, LTH, LCA, LFO, LTO, RTH, RCA, RFO, RTO], GOV = [SP, SP1, SP2, BOY, BAS], UST = [...GOV, ...KOLR, ...KOLL], PB = 3, PR = 4; // pelerin: 3 sütun, 4 sıra
export const KEM = { SP2, BAS, RHA, LHA, LFA, RFA, RUA, LUA, PEL };

// ---------- Dördeyler (düz dizilerde) ----------
const mul = (o, i, a, j, b, k) => { const x1 = a[j], y1 = a[j + 1], z1 = a[j + 2], w1 = a[j + 3], x2 = b[k], y2 = b[k + 1], z2 = b[k + 2], w2 = b[k + 3]; o[i] = w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2; o[i + 1] = w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2; o[i + 2] = w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2; o[i + 3] = w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2; };
const don = (o, i, a, j, x, y, z) => { const qx = a[j], qy = a[j + 1], qz = a[j + 2], qw = a[j + 3], tx = 2 * (qy * z - qz * y), ty = 2 * (qz * x - qx * z), tz = 2 * (qx * y - qy * x); o[i] = x + qw * tx + qy * tz - qz * ty; o[i + 1] = y + qw * ty + qz * tx - qx * tz; o[i + 2] = z + qw * tz + qx * ty - qy * tx; };
const kar1 = (o, i, a, b, w) => { let d = a[i] * b[i] + a[i + 1] * b[i + 1] + a[i + 2] * b[i + 2] + a[i + 3] * b[i + 3]; const s = d < 0 ? -w : w, u = 1 - w, x = a[i] * u + b[i] * s, y = a[i + 1] * u + b[i + 1] * s, z = a[i + 2] * u + b[i + 2] * s, q = a[i + 3] * u + b[i + 3] * s; d = 1 / (sqrt(x * x + y * y + z * z + q * q) || 1); o[i] = x * d; o[i + 1] = y * d; o[i + 2] = z * d; o[i + 3] = q * d; };
const eksen = (o, i, x, y, z, a) => { const s = sin(a / 2) / (hypot(x, y, z) || 1); o[i] = x * s; o[i + 1] = y * s; o[i + 2] = z * s; o[i + 3] = cos(a / 2); };
const Q1 = new Float32Array(4), Q2 = new Float32Array(4), Q3 = new Float32Array(4), Q4 = new Float32Array(4), V1 = new Float32Array(3), V2 = new Float32Array(3), vA = new T.Vector3(), vB = new T.Vector3(), vC = new T.Vector3(), M1 = new T.Matrix4(), qA = new T.Quaternion(), qB = new T.Quaternion();
const yum = (v, a, b) => { v = max(0, min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
// Duruş: 22 yön ve kalçanın yeri
export class Durus { constructor() { this.q = new Float32Array(NB * 4); for (let i = 3; i < NB * 4; i += 4) this.q[i] = 1; this.p = new Float32Array(3); } al(o) { this.q.set(o.q); this.p.set(o.p); return this; }
  // Listedeki kemikleri b duruşuna w kadar yaklaştırır; liste yoksa hepsini ve kalçanın yerini
  kar(b, w, L) { if (w <= 0.001) return this; if (!L) { for (let i = 0; i < NB * 4; i += 4) kar1(this.q, i, this.q, b.q, w); for (let i = 0; i < 3; i++) this.p[i] += (b.p[i] - this.p[i]) * w; } else for (const k of L) kar1(this.q, k * 4, this.q, b.q, w); return this; } }

// ---------- Dosyalar ----------
let hazirlik = null; export const hareketYukle = () => (hazirlik ??= Promise.all([ac('basl', false, true).then((D) => { BSL = D; }), get('insan/hareket.k').then(acHareket).then((h) => { HK = h; }), ekDoku()]).catch((e) => { hazirlik = null; throw e; }));
export const DOSYA = { savasci: 'sav', bozkir: 'savk', genc: 'genc', kale: 'kale', usta: 'usta', izci: 'okce', bozkirok: 'okc', keskin: 'kesk', kristal: 'buy', run: 'buye', kor: 'kor' }, KADIN = new Set(['bozkir', 'bozkirok', 'kristal']);
const ekKaplama = async (D) => {
  const u = URL.createObjectURL(new Blob([D.ek], { type: 'image/webp' })), m = new Image(); m.src = u; await new Promise((ok, no) => { m.onload = ok; m.onerror = no; }); URL.revokeObjectURL(u);
  const c = document.createElement('canvas'), W = m.width, H = m.height, w = W / 4; c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(m, 0, 0); const p = x.getImageData(0, 0, W, H).data, o = new Uint8Array(w * H * 4);
  for (let j = 0, q = 0; j < H; j++) for (let i = 0; i < w; i++, q += 4) for (let k = 0; k < 4; k++) o[q + k] = p[(j * W + i + k * w) * 4]; return [o, w, H];
};
const birak = (t) => { t.onUpdate = () => { if (window.__ac?.gpu) return; t.image.data = null; t.onUpdate = null; }; };
export async function loadBeden(k) {
  if (YM[k]) return YM[k]; const [D] = await Promise.all([ac(DOSYA[k], false, true), hareketYukle()]); if (YM[k]) return YM[k]; const { h } = D, [, w0, h0] = h.tex;
  const tex = (D.tex = new T.CompressedTexture([], w0, h0)); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; tex.wrapS = tex.wrapT = T.ClampToEdgeWrapping; kapla(tex, D.mips, w0, h0); delete D.mips;
  const [e, w, H] = await ekKaplama(D), ek = (D.ekt = new T.DataTexture(e, w, H, T.RGBAFormat)); delete D.ek; ek.minFilter = T.LinearMipmapLinearFilter; ek.magFilter = T.LinearFilter; ek.generateMipmaps = true; ek.needsUpdate = true; birak(ek);
  D.k = k; D.kadin = KADIN.has(k); olcu(D); MODEL[k] = { h: D.eski, F: {}, tex, yeni: true }; return (YM[k] = D);
}
YENI.f = (k) => DOSYA[k] && loadBeden(k);
export async function tazeleBeden() { for (const k in YM) { const D = await ac(DOSYA[k], true, true); kapla(YM[k].tex, D.mips, D.h.tex[1], D.h.tex[2]); const [e] = await ekKaplama(D); YM[k].ekt.image.data = e; birak(YM[k].ekt); YM[k].ekt.needsUpdate = true; } await ekDoku(true); }

// ---------- Ölçüler ----------
const cik = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], bir = (a) => { const l = hypot(...a) || 1; return a.map((v) => v / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nok = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], kat = (a, k) => a.map((v) => v * k), top = (...L) => L.reduce((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]);
function olcu(D) {
  const { h } = D, ix = Object.fromEntries(h.kemik.map((n, i) => [n, i])), B = (n) => h.bas[ix[n]]; D.sira = HK.kemik.map((n) => ix[n]); D.p0 = new Float32Array(NB * 3); HK.kemik.forEach((n, i) => D.p0.set(B(n), i * 3)); const p0 = D.p0;
  // Hareket kayıtları iskeletin mutlak yönlerini verir; buradaki ters yönle modelin duruşundan sapmaya çevrilir
  const W = HK.W[D.kadin ? 'f' : 'm']; D.W1 = new Float32Array(NB * 4); W.forEach((q, i) => D.W1.set([-q[0], -q[1], -q[2], q[3]], i * 4));
  const bacak = B('L Thigh')[1] - B('L Foot')[1]; D.kat = bacak / HK.bacak; D.boy = 0; for (let i = 1; i < D.K.p.length; i += 3) D.boy = max(D.boy, D.K.p[i]);
  // Uzuv aşağı sarkarkenki sapma: eski eklemlerin dönüşü bunun üstüne biner
  D.asagi = new Float32Array(NB * 4); for (let i = 0; i < NB; i++) D.asagi[i * 4 + 3] = 1; const yay = (i, a) => { const d = bir(a), c = crs(d, [0, -1, 0]), w = 1 - d[1], l = 1 / hypot(...c, w); D.asagi.set([c[0] * l, c[1] * l, c[2] * l, w * l], i * 4); };
  for (const [u, f, e, t, c, a, y] of [[LUA, LFA, LHA, LTH, LCA, LFO, 'L'], [RUA, RFA, RHA, RTH, RCA, RFO, 'R']]) { yay(u, cik(B(y + ' Forearm'), B(y + ' UpperArm'))); yay(f, cik(B(y + ' Hand'), B(y + ' Forearm'))); D.asagi.copyWithin(e * 4, f * 4, f * 4 + 4); yay(t, cik(B(y + ' Calf'), B(y + ' Thigh'))); yay(c, cik(B(y + ' Foot'), B(y + ' Calf'))); }
  D.el = {}; for (const y of ['L', 'R']) {
    const H = B(y + ' Hand'), e = bir(cik(B(y + ' Finger2'), H)), f = cik(B(y + ' Finger1'), B(y + ' Finger4')); let a = bir(crs(e, f)); if (a[0] * (y === 'L' ? 1 : -1) + a[1] * 0.6 < 0) a = kat(a, -1); const c = bir(cik(f, kat(e, nok(f, e)))), O = top(H, kat(e, 0.088), kat(a, -0.034)), on = bir(cik(H, B(y + ' Forearm')));
    const G = {}; for (const [n, eg] of [['kilic', 0.55], ['sap', 0.12], ['yay', 0.07]]) { const Z = bir(top(kat(c, cos(eg)), kat(e, sin(eg)))), yan = bir(top(kat(e, cos(eg)), kat(c, -sin(eg)))), X = n === 'yay' ? crs(kat(yan, -1), Z) : yan, Yy = crs(Z, X); G[n] = { Z, yan, q: new Float32Array(new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(new T.Vector3(...X), new T.Vector3(...Yy), new T.Vector3(...Z))).toArray()) }; }
    // Parmaklar: her boğum kendi ekleminde avuca doğru kıvrılır
    const ax = bir(crs(a, e)), P = []; for (let q = 0; q < 5; q++) for (const s of ['', '1', '2']) { const n = `${y} Finger${q}${s}`; let ek = ax; if (!q) { const u = bir(cik(B(y + ' Finger01'), B(y + ' Finger0'))), pal = bir(top(kat(a, -0.9), kat(e, 0.5))); ek = bir(crs(u, pal)); } P.push({ i: ix[n], p: B(n), ek, k: q ? (s === '' ? 0.95 : s === '1' ? 1.15 : 0.75) : s === '' ? 0.36 : s === '1' ? 0.28 : 0.24, s: s === '' ? 0 : +s }); }
    D.el[y] = { H, e, a, c, O, G, P, on };
  }
  // Taban noktaları: topuk, tarak ve burun. Ayaklar bunlarla yere basar
  D.taban = [[LFO, LTO, 'L'], [RFO, RTO, 'R']].map(([f, t, y]) => { const F = B(y + ' Foot'), O = B(y + ' Toe0'); return [[f, F[0], 0, F[2] - 0.075], [f, O[0], 0, O[2]], [t, O[0], 0, O[2] + 0.085]]; });
  // Eski eklemlerin ölçüsü (models.js skeleton): kurallar aynı boyda bir gövdeyle işler
  const hip = p0[1], J = { torso: [0, 0, 0], head: cik(B('Head'), [0, hip, 0]), cape: [0, B('Neck')[1] - hip - 0.04, B('Neck')[2] - 0.13] }; for (const y of ['L', 'R']) for (const [a, n] of [['arm', 'UpperArm'], ['fore', 'Forearm'], ['hand', 'Hand'], ['leg', 'Thigh'], ['shin', 'Calf'], ['foot', 'Foot']]) J[a + y] = cik(B(`${y} ${n}`), [0, hip, 0]);
  D.eski = { hip, J, toe: 0.2, heel: 0.09, headbox: [[0, 0, 0], [0, D.boy - B('Head')[1], 0]] };
  agirlik(D);
}
// Pelerin kendi kemiklerine bağlanır: üç sütun, dört sıra; her karede rüzgâr ve hareketle savrulur
function agirlik(D) {
  const G = D.G, n0 = D.h.kemik.length; D.pel0 = null; const L = D.h.blok.filter((q) => q.t === 'pelerin'); if (!L.length) return; let y0 = 9, y1 = -9, x1 = 0; const her = (f) => { for (const q of L) for (let v = q.v; v < q.v + q.n; v++) f(v, G.p[v * 3], G.p[v * 3 + 1], G.p[v * 3 + 2]); };
  her((v, x, y) => { y0 = min(y0, y); y1 = max(y1, y); x1 = max(x1, abs(x)); }); const U = y1 - 0.12, h = (U - y0) / (PR - 0.35), T0 = Array.from({ length: PB * (PR + 1) }, () => [0, 0, 0, 0]);
  her((v, x, y, z) => { const c = max(0, min(PB - 1, (x / x1 + 1) / 2 * (PB - 1))), r = max(0, min(PR, (U - y) / h)); const t = T0[Math.round(r) * PB + Math.round(c)]; t[0] += x; t[1] += y; t[2] += z; t[3]++; });
  D.pel0 = { h, P: T0.map((t, i) => { const r = floor(i / PB), c = i % PB; return [t[3] ? t[0] / t[3] : (c / (PB - 1) * 2 - 1) * x1 * 0.7, U - r * h, t[3] ? t[2] / t[3] : -0.25]; }) }; for (let c = 0; c < PB; c++) for (let r = 1; r <= PR; r++) { const a = D.pel0.P[r * PB + c], b = D.pel0.P[(r - 1) * PB + c]; if (abs(a[2]) < 0.02) a[2] = b[2]; }
  her((v, x, y) => { const c = max(0, min(PB - 1.001, (x / x1 + 1) / 2 * (PB - 1))), r = (U - y) / h, a = v * 4, ci = floor(c), cf = c - ci, rr = max(0, min(PR - 1.001, r - 0.5)), ri = floor(rr), rf = rr - ri, w = yum(U + 0.1 - y, 0, 0.16); if (w <= 0) return;
    const W = [[ri * PB + ci, (1 - rf) * (1 - cf)], [ri * PB + ci + 1, (1 - rf) * cf], [(ri + 1) * PB + ci, rf * (1 - cf)], [(ri + 1) * PB + ci + 1, rf * cf]].sort((p, q) => q[1] - p[1]); if (w < 0.999) { W[3] = [D.sira[SP2] - n0, 1 - w]; for (let i = 0; i < 3; i++) W[i][1] *= w; } const s = W.reduce((p, q) => p + q[1], 0); let k = 0; for (let i = 0; i < 4; i++) { G.b[a + i] = n0 + W[i][0]; k += G.w[a + i] = Math.round(W[i][1] / s * 255); } G.w[a] += 255 - k; });
}

// ---------- Hareket kayıtları ----------
const sapma = (D, ad) => { const c = HK.klip[ad]; if (!c) throw new Error('hareket yok: ' + ad); const C = (D.kadin ? (c.f1 ??= {}) : (c.m1 ??= {})); if (C.q) return C; const n = c.n, q = (C.q = new Float32Array(n * NB * 4)), p = (C.p = new Float32Array(n * 3)); for (let i = 0; i < n; i++) { for (let b = 0; b < NB; b++) { const o = i * 91 + b * 4; for (let j = 0; j < 4; j++) Q1[j] = c.d[o + j] / 32000; mul(q, (i * NB + b) * 4, Q1, 0, D.W1, b * 4); } for (let j = 0; j < 3; j++) p[i * 3 + j] = c.d[i * 91 + 88 + j] / 8000; } return C; };
export const klipVar = (ad) => !!HK?.klip[ad]; export const klipSn = (ad) => (HK.klip[ad].n - 1) / HK.klip[ad].f;
// t saniyedeki duruş; döngülerde u evre (0-1)
function oku(D, ad, t, o, dongu) {
  const c = HK.klip[ad], C = sapma(D, ad), n = c.n; let f = dongu ? ((t % 1 + 1) % 1) * n : max(0, min(n - 1, t * (c.f || 20))); const i = min(n - 1, floor(f)), j = dongu ? (i + 1) % n : min(n - 1, i + 1); f -= i; const a = i * NB * 4, b = j * NB * 4, q = C.q;
  for (let k = 0; k < NB * 4; k += 4) { let d = q[a + k] * q[b + k] + q[a + k + 1] * q[b + k + 1] + q[a + k + 2] * q[b + k + 2] + q[a + k + 3] * q[b + k + 3]; const s = d < 0 ? -f : f, u = 1 - f; let l = 0; for (let e = 0; e < 4; e++) { const v = q[a + k + e] * u + q[b + k + e] * s; o.q[k + e] = v; l += v * v; } l = 1 / sqrt(l); for (let e = 0; e < 4; e++) o.q[k + e] *= l; }
  for (let e = 0; e < 3; e++) o.p[e] = (C.p[i * 3 + e] * (1 - f) + C.p[j * 3 + e] * f) * D.kat; o.p[1] = o.p[1] + D.p0[1] - HK.kalca * D.kat; return o;
}
// Kaydın içinde gidip gelen bekleyiş: sona gelince yumuşakça geri döner
const salin = (ad, t) => { const s = klipSn(ad), u = (t / s) % 2; return (u < 1 ? u : 2 - u) * s; };

// ---------- Yürüyüş ----------
// Her karakterin kendi adımları, yavaştan hızlıya. d gövdeye eklenen tavır: eg öne eğim, om omuz geri, cene baş eğimi, ac kolların açıklığı, sal kol salınımı
const Y_ = (L, d = {}) => ({ L, eg: 0, om: 0, cene: 0, ac: 0, ...d });
const YUR = {
  savasci: Y_(['stroll', 'yuru2', 'hizli', 'kos0', 'kos1b', 'kos2'], { eg: 0.05, om: 0.04, ac: 0.1 }), genc: Y_(['stroll', 'yuru', 'hizli', 'kos1', 'kos2'], { eg: 0.02 }), kale: Y_(['cool', 'yuru2', 'hizli1', 'kos0', 'kos1b', 'kos2'], { om: 0.07, ac: 0.12 }), usta: Y_(['stroll', 'yuru', 'hizli1', 'kos0', 'kos2'], { eg: 0.07, cene: 0.05 }),
  bozkir: Y_(['stroll', 'oz', 'hizli', 'kos1', 'kos2'], { om: 0.04, ac: 0.06 }), izci: Y_(['stroll', 'yuru', 'hizli', 'kos0', 'kos1', 'kos2'], { eg: 0.06 }), bozkirok: Y_(['cool', 'yuru', 'hizli', 'kos1b', 'kos1', 'kos2'], { om: 0.03 }), keskin: Y_(['cool', 'cool2', 'hizli', 'kos1', 'kos2'], { eg: 0.03, cene: 0.04 }),
  kristal: Y_(['cool', 'yuru2', 'hizli', 'kos1b', 'kos2'], { om: 0.05, cene: -0.03 }), run: Y_(['stroll', 'cool', 'hizli1', 'kos0', 'kos2'], { eg: 0.03 }), kor: Y_(['cool2', 'yuru2', 'hizli', 'kos1b', 'kos2'], { om: 0.07, cene: -0.04 }),
};
const adimlar = (D) => (D.adim ??= YUR[D.k].L.map((n) => { const ad = (D.kadin ? 'f.' : 'm.') + n, c = HK.klip[ad]; return { ad, v: c.v * D.kat, L: c.L * D.kat }; }).sort((a, b) => a.v - b.v));
const aralik = (D, v) => { const L = adimlar(D); let i = 0; while (i < L.length - 2 && v > L[i + 1].v) i++; return [L[i], L[i + 1], max(0, min(1, (v - L[i].v) / (L[i + 1].v - L[i].v)))]; };
// Bir tam adım çiftinin yerdeki boyu; oyun adım sayacını bununla yürütür, ayak yerde kaymaz
export const cevrim = (D, v) => { const [a, b, w] = aralik(D, v), L = adimlar(D); return (a.L + (b.L - a.L) * w) * (v < L[0].v ? max(0.45, sqrt(v / L[0].v)) : 1); };
const dA = new Durus(), dB = new Durus(), dC = new Durus(), dE = new Durus();
function yuru(D, v, faz, o) { const [a, b, w] = aralik(D, v); oku(D, a.ad, faz, o, true); if (w > 0.01) o.kar(oku(D, b.ad, faz, dB, true), w); return o; }

// ---------- Eski eklemlerden duruş ----------
const e1 = new Float32Array(16), qt = (o, i, q) => { o[i] = q.x; o[i + 1] = q.y; o[i + 2] = q.z; o[i + 3] = q.w; };
const E = {}; for (const n of ['body', 'torso', 'head', 'armR', 'armL', 'foreR', 'foreL', 'legR', 'legL', 'shinR', 'shinL', 'footR', 'footL', 'weapon', 'off']) E[n] = new Float32Array(4);
function eskiOku(r) { const z = (n, u) => { qt(Q1, 0, r[n].quaternion); if (u) mul(E[n], 0, E[u], 0, Q1, 0); else E[n].set(Q1); }; z('body'); z('torso', 'body'); z('head', 'torso'); for (const S of ['R', 'L']) { z('arm' + S, 'torso'); z('fore' + S, 'arm' + S); z('leg' + S, 'body'); z('shin' + S, 'leg' + S); z('foot' + S, 'shin' + S); } z('weapon', 'foreR'); z('off', 'foreL'); }
function eski(D, r, o) {
  const q = o.q, A = D.asagi, koy = (i, e) => mul(q, i * 4, e, 0, A, i * 4), ara = (i, a, b, w) => { e1.set(a, 0); e1.set(b, 4); let d = 0; for (let k = 0; k < 4; k++) d += a[k] * b[k]; if (d < 0) for (let k = 4; k < 8; k++) e1[k] = -e1[k]; let l = 0; for (let k = 0; k < 4; k++) { q[i * 4 + k] = e1[k] * (1 - w) + e1[k + 4] * w; l += q[i * 4 + k] ** 2; } l = 1 / sqrt(l); for (let k = 0; k < 4; k++) q[i * 4 + k] *= l; };
  ara(PEL, E.body, E.torso, 0.2); ara(SP, E.body, E.torso, 0.45); ara(SP1, E.body, E.torso, 0.75); ara(SP2, E.body, E.torso, 1); ara(BOY, E.torso, E.head, 0.5); ara(BAS, E.torso, E.head, 1);
  for (const [S, ko, ua, fa, ha, th, ca, fo, to] of [['L', LKO, LUA, LFA, LHA, LTH, LCA, LFO, LTO], ['R', RKO, RUA, RFA, RHA, RTH, RCA, RFO, RTO]]) {
    koy(ua, E['arm' + S]); koy(fa, E['fore' + S]); koy(ha, E['fore' + S]); koy(th, E['leg' + S]); koy(ca, E['shin' + S]); koy(fo, E['foot' + S]); koy(to, E['foot' + S]);
    // Omuz, kalkan kolla birlikte yükselir: köprücük kemiği kolun açılmasının bir bölümünü alır
    don(V1, 0, E['arm' + S], 0, 0, -1, 0); Q2[0] = -E.torso[0]; Q2[1] = -E.torso[1]; Q2[2] = -E.torso[2]; Q2[3] = E.torso[3]; don(V2, 0, Q2, 0, V1[0], V1[1], V1[2]); const kl = max(0, V2[1] + 0.55), on = max(0, V2[2]), s = S === 'L' ? 1 : -1; eksen(Q1, 0, 0, 0, 1, s * min(0.5, kl * 0.36)); eksen(Q3, 0, 0, 1, 0, -s * on * 0.22); mul(Q4, 0, Q1, 0, Q3, 0); mul(q, ko * 4, E.torso, 0, Q4, 0);
  }
  o.p[0] = r.body.position.x; o.p[1] = r.body.position.y; o.p[2] = r.body.position.z; return o;
}

// ---------- Beden ----------
class Iskelet extends T.Skeleton { constructor(y, n) { super([], []); this.y = y; this.boneMatrices = new Float32Array(n * 16); this.bones = { length: n }; } calculateInverses() {} pose() {} update() { this.y.ciz(); if (this.boneTexture) this.boneTexture.needsUpdate = true; } }
// Yuvarlanırken yere değen yerler ve kalınlıkları
const YUVAR = [[PEL, 0.15], [SP1, 0.15], [SP2, 0.16], [BAS, 0.1], [LHA, 0.04], [RHA, 0.04], [LCA, 0.06], [RCA, 0.06]];
export class Vucut {
  constructor(r, look) {
    const D = (this.D = YM[look]); this.r = r; this.n0 = D.h.kemik.length; this.nPel = this.n0; this.nEk = this.n0 + PB * PR; this.isk = new Iskelet(this, this.nEk + 5); // en sonda: silah, sol el, kalkan, gövde, kalça
    this.S = new Durus(); this.X = new Durus(); this.eskiS = new Durus(); this.gT = 1; this.gS = 0.15; this.P = new Float32Array(NB * 3); this.kav = { L: 28, R: 74 }; this.elM = { L: null, R: null }; this.elK = { L: -1, R: -1 }; this.MW = { weapon: new T.Matrix4(), off: new T.Matrix4(), shield: new T.Matrix4() }; this.t = 0; this.v = 0; this.faz = 0; this.son = null; this.ayri = false; this.gw = 0;
    this.silG = 'kilic'; this.solG = 'yay'; for (const n of ['weapon', 'off']) { r[n].matrixWorldAutoUpdate = false; } this.kap = null; this.dag = []; r.root.userData.beden = this;
  }
  // Ağları kurar: zırh takımı (parçaları eşyaya göre), baş, elde ve sırtta taşınanlar
  giy(eq, tasinan) {
    const D = this.D, r = this.r, z = secim(D, eq, r.dye?.value, r.look), L = D.h.blok, G = D.G; this.eq = eq; this.sec = z; r.susR ??= { value: new T.Color() }; r.susA ??= { value: new T.Vector4() }; r.susK ??= { value: new T.Vector4() }; kademe(eq, r.susK.value); r.susS ??= { value: new T.Color() }; const nd = nadir(eq.weapon, r.susS.value); tasinan = tasinan.map((q) => { if (q[0] > 1) return q; const b = genis(q[1], eq.weapon); b.sil = true; b.ndr = nd; return [q[0], b]; }); tasinan = [...tasinan, ...susle(D, eq, z, this.nEk, r.susR.value, r.susA.value)];
    if (!this.kit) {
      const g = new T.BufferGeometry(), nv = G.p.length / 3; if (!D.or) { D.or = { position: new T.BufferAttribute(G.p, 3), normal: new T.BufferAttribute(G.nr, 3, true), kuv: new T.BufferAttribute(G.u, 2), skinIndex: new T.BufferAttribute(G.b, 4), skinWeight: new T.BufferAttribute(G.w, 4, true) }; }
      for (const a in D.or) g.setAttribute(a, D.or[a]); g.setAttribute('bc', new T.BufferAttribute(new Uint8Array(nv * 4), 4, true)); g.setAttribute('bd', new T.BufferAttribute(new Uint8Array(nv * 4), 4)); this.kit = this.ag(g, (r.kmat ??= kitMat(r)));
      if (!D.bg) { const K = D.K, b = (D.bg = new T.BufferGeometry()); acikTen(K); b.setAttribute('position', new T.BufferAttribute(K.p, 3)); b.setAttribute('normal', new T.BufferAttribute(K.nr, 3, true)); b.setAttribute('uv', new T.BufferAttribute(K.u, 2, true)); b.setAttribute('ba', new T.BufferAttribute(Uint8Array.from({ length: K.x.length * 2 }, (_, i) => (i % 4 < 2 ? K.x[(i >> 2) * 2 + i % 4] : 0)), 4)); b.setAttribute('skinIndex', new T.BufferAttribute(K.b, 4)); b.setAttribute('skinWeight', new T.BufferAttribute(K.w, 4, true)); b.setIndex(new T.BufferAttribute(K.i, 1)); b.userData.shared = true; b.userData.y = D.h.kl; b.userData.tut = true; }
      this.bas = this.ag(D.bg, (r.bmat ??= basMat(r, D)));
    }
    // Görünen parçaların üçgenleri üç ayrıntı düzeyinde yan yana dizilir
    const g = this.kit.geometry, V = L.map((q) => z.gor(q)), Y = [0, 1, 2].map((d) => L.reduce((s, q, i) => s + (V[i] ? q.l[d][1] : 0), 0)), I = new Uint16Array(Y[0] + Y[1] + Y[2]); let at = 0; const y = []; for (let d = 0; d < 3; d++) { y.push([at, Y[d]]); L.forEach((q, i) => { if (V[i]) { I.set(G.i.subarray(q.l[d][0], q.l[d][0] + q.l[d][1]), at); at += q.l[d][1]; } }); }
    g.setIndex(new T.BufferAttribute(I, 1)); g.userData.y = y; g.setDrawRange(0, Y[0]); UF.iste(g, 0, Y[0], 0.005, (a, n) => { y[3] = [a, n]; }); const c = g.attributes.bc, d = g.attributes.bd;
    L.forEach((q, i) => { if (!V[i]) return; const b = z.boya(q), ao = z.ao(q), sn = z.isle(q), ick = z.icte(q); for (let v = q.v; v < q.v + q.n; v++) { const a = v * 4; c.array[a] = b[0]; c.array[a + 1] = b[1]; c.array[a + 2] = b[2]; c.array[a + 3] = b[3]; d.array[a] = b[4] + (sn ? sn * 16 : ick ? 96 : 0); d.array[a + 1] = b[5]; d.array[a + 2] = max(ao, G.x[v * 2]); d.array[a + 3] = min(255, G.x[v * 2 + 1] * b[6]); } }); c.needsUpdate = d.needsUpdate = true;
    this.bas.geometry = z.sacsiz ? sacsiz(D, z.sacsiz) : D.bg; if (this.tas) { r.root.remove(this.tas); this.tas.geometry.dispose(); this.tas = null; }
    if (tasinan.length || z.bas) this.tas = this.ag(birlestir(tasinan, this.nEk, z.bas && D, z.bas), r.kmat);
    for (const m of [this.kit, this.bas, this.tas]) if (m) m.material = m === this.bas ? r.bmat : r.kmat;
  }
  ag(g, mat) {
    const m = new T.SkinnedMesh(g, mat), r = this.r; m.bindMode = 'detached'; m.castShadow = true; m.skeleton = this.isk; m.boundingSphere = new T.Sphere(new T.Vector3(0, 0.95, 0), 2.1); g.boundingSphere ??= m.boundingSphere; m.updateMatrixWorld(); m.beden = this; g.userData.tut = true; // giysi değişince yeniden yazılır, kopyası bellekten bırakılmaz
    const ara = (d) => { const g = m.geometry, [a, n] = g.userData.y[d === 0 && UF.orta() && g.userData.y[3] ? 3 : d]; g.setDrawRange(a, n); }; m.onBeforeShadow = () => ara(2); m.onAfterShadow = () => ara(0); m.onBeforeRender = () => ara(r.far ? 1 : 0); r.root.add(m); return m;
  }
  // Duruş değişince eski duruştan yenisine yumuşak geçiş başlatır
  gecis(ad, sn) { if (this.son === ad) return; this.son = ad; this.eskiS.al(this.S); this.gT = 0; this.gS = sn; }
  kalca() { return this.D.p0[1]; } // ayakta dururken kalçanın yerden yüksekliği
  tur(v) { return cevrim(this.D, v); } // bir tam adım çifti kaç metre
  // Bakış yere düşmez: baş, gövde öne eğilse de karşıya bakar. Yerde yatarken karışmaz
  bakis(S, P) {
    const b = BAS * 4; don(V1, 0, S.q, b, 0, 0, 1); const x = V1[0], z = V1[2], c = Math.hypot(x, z); if (c < 0.35 || P[BAS * 3 + 1] - P[1] < 0.35) return;
    const d = min(0.6, max(0, Math.atan2(-V1[1], c) - 0.08) * 0.85) / 2, k = sin(d) / c; if (d > 0) { Q1.set([-z * k, 0, x * k, cos(d)]); mul(Q2, 0, Q1, 0, S.q, b); S.q.set(Q2, b); }
  }
  // Hedef duruş X hazır: geçiş, ayak basışı, eller ve silahlar
  bitir(dt, o = {}) {
    const S = this.S.al(this.X), D = this.D; if (this.gT < this.gS) { this.gT += dt; const w = 1 - yum(this.gT / this.gS, 0, 1); S.kar(this.eskiS, w); }
    const P = this.fk(S); if (!o.hava) { let m = 9; for (const L of D.taban) for (const [b, x, y, z] of L) { don(V1, 0, S.q, b * 4, x - D.p0[b * 3], y - D.p0[b * 3 + 1], z - D.p0[b * 3 + 2]); m = min(m, P[b * 3 + 1] + V1[1]); } for (const [b, k] of o.yuvar ? YUVAR : []) m = min(m, P[b * 3 + 1] - k); const d = m < 0 ? -m : o.bas ? -m * o.bas : 0; if (d) { S.p[1] += d; for (let i = 1; i < NB * 3; i += 3) P[i] += d; } }
    this.bakis(S, P); this.eller(o); this.kare = true; return S;
  }
  fk(S) { const { p0 } = this.D, P = this.P, q = S.q; P[0] = S.p[0]; P[1] = S.p[1]; P[2] = S.p[2]; for (let i = 1; i < NB; i++) { const u = PAR[i]; don(P, i * 3, q, u * 4, p0[i * 3] - p0[u * 3], p0[i * 3 + 1] - p0[u * 3 + 1], p0[i * 3 + 2] - p0[u * 3 + 2]); P[i * 3] += P[u * 3]; P[i * 3 + 1] += P[u * 3 + 1]; P[i * 3 + 2] += P[u * 3 + 2]; } return P; }
  // Bilek: silahın istenen yönü elin yönünü belirler; bilek en çok altmış derece bükülür, fazlası silaha yansır
  bilek(y, zx, zy, zz, hx, hy, hz, w) {
    const D = this.D, q = this.S.q, el = D.el[y], G = el.G[y === 'R' ? this.silG : this.solG], fa = (y === 'R' ? RFA : LFA) * 4, ha = (y === 'R' ? RHA : LHA) * 4; let l = hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l; if (hx === null) { don(V1, 0, q, fa, ...el.on); [hx, hy, hz] = V1; } let d = hx * zx + hy * zy + hz * zz; if (abs(d) > 0.985) { don(V1, 0, q, ha, ...el.e); [hx, hy, hz] = V1; d = hx * zx + hy * zy + hz * zz; } hx -= zx * d; hy -= zy * d; hz -= zz * d; l = hypot(hx, hy, hz) || 1; vA.set(hx / l, hy / l, hz / l); vB.set(zx, zy, zz); vC.crossVectors(vB, vA); M1.makeBasis(vA, vC, vB); qA.setFromRotationMatrix(M1);
    if (!G.t) { vA.set(...G.yan); vB.set(...G.Z); vC.crossVectors(vB, vA); G.t = new T.Quaternion().setFromRotationMatrix(M1.makeBasis(vA, vC, vB)).invert(); } qA.multiply(G.t); qt(Q3, 0, qA); // istenen el
    // Ön kola göre fark: burulma ve bükülme ayrılır
    Q1[0] = -q[fa]; Q1[1] = -q[fa + 1]; Q1[2] = -q[fa + 2]; Q1[3] = q[fa + 3]; mul(Q2, 0, Q1, 0, Q3, 0); if (Q2[3] < 0) for (let i = 0; i < 4; i++) Q2[i] = -Q2[i]; const [ax, ay, az] = el.on, pr = Q2[0] * ax + Q2[1] * ay + Q2[2] * az; let tw = 2 * atan2(pr, Q2[3]); tw = max(-1.75, min(1.75, tw)); eksen(Q1, 0, ax, ay, az, 2 * atan2(pr, Q2[3])); Q4[0] = -Q1[0]; Q4[1] = -Q1[1]; Q4[2] = -Q1[2]; Q4[3] = Q1[3]; const b = Q1.slice(); mul(b, 0, Q2, 0, Q4, 0); if (b[3] < 0) for (let i = 0; i < 4; i++) b[i] = -b[i]; const a = 2 * acos(min(1, b[3])), sn = hypot(b[0], b[1], b[2]) || 1, a2 = min(a, 1.05);
    eksen(Q2, 0, b[0] / sn, b[1] / sn, b[2] / sn, a2); eksen(Q1, 0, ax, ay, az, tw * 0.5); if (w < 1) { eksen(Q2, 0, b[0] / sn, b[1] / sn, b[2] / sn, a2); } const f0 = Q3.slice(); f0.set(q.subarray(fa, fa + 4)); eksen(Q4, 0, ax, ay, az, tw); mul(Q3, 0, Q2, 0, Q4, 0); mul(Q2, 0, f0, 0, Q3, 0); const eski_ = q.slice(ha, ha + 4); for (let i = 0; i < 4; i++) q[ha + i] = eski_[i]; const t8 = new Float32Array(8); t8.set(eski_, 0); kar1(t8, 0, t8, Q2, w); for (let i = 0; i < 4; i++) q[ha + i] = t8[i]; eksen(Q1, 0, ax, ay, az, tw * 0.5 * w); mul(q, fa, f0, 0, Q1, 0); // ön kol burulmanın yarısını alır
  }
  eller(o) {
    const { r, D, S, P } = this, q = S.q; const sR = o.silah ?? 0, sL = o.sol ?? 0; if (sR > 0.01) { don(V2, 0, E.weapon, 0, 0, 0, 1); this.bilek('R', V2[0], V2[1], V2[2], null, 0, 0, sR); } if (sL > 0.01) { don(V2, 0, E.off, 0, 0, 0, 1); if (this.solG === 'yay') { don(V1, 0, E.off, 0, 0, -1, 0); this.bilek('L', V2[0], V2[1], V2[2], V1[0], V1[1], V1[2], sL); } else this.bilek('L', V2[0], V2[1], V2[2], null, 0, 0, sL); }
    for (const [y, ha, n, G] of [['R', RHA, 'weapon', this.silG], ['L', LHA, 'off', this.solG]]) { const el = D.el[y], g = el.G[G]; mul(Q1, 0, q, ha * 4, g.q, 0); don(V1, 0, q, ha * 4, el.O[0] - el.H[0], el.O[1] - el.H[1], el.O[2] - el.H[2]); const m = this.MW[n]; qA.fromArray(Q1); vA.set(P[ha * 3] + V1[0], P[ha * 3 + 1] + V1[1], P[ha * 3 + 2] + V1[2]); m.compose(vA, qA, BIR); r[n].matrixWorld.multiplyMatrices(r.root.matrixWorld, m); }
    if (o.iki) this.kavra(o.iki);
    // Kalkan sol ön kola bağlıdır, sırttayken göğse
    if (o.sirtta) this.sirta();
    const s = r.shield, sirt = s.parent === r.torso, b = sirt ? SP2 : LFA; Q2.set(D.asagi.subarray(b * 4, b * 4 + 4)); Q2[0] = -Q2[0]; Q2[1] = -Q2[1]; Q2[2] = -Q2[2]; mul(Q1, 0, q, b * 4, Q2, 0); qA.fromArray(Q1); if (sirt) { don(V1, 0, q, SP2 * 4, 0, D.p0[1] - D.p0[SP2 * 3 + 1], -D.p0[SP2 * 3 + 2]); vA.set(P[SP2 * 3] + V1[0], P[SP2 * 3 + 1] + V1[1], P[SP2 * 3 + 2] + V1[2]); } else vA.set(P[LFA * 3], P[LFA * 3 + 1], P[LFA * 3 + 2]); s.updateMatrix(); this.MW.shield.compose(vA, qA, BIR).multiply(s.matrix);
  }
  // Sol el, sağ eldeki uzun sapın d metre ilerisini ya da gerisini tutar: omuz ve dirsek o noktaya göre bükülür
  kavra(d) {
    const { D, S, P } = this, q = S.q, el = D.el.L, m = this.MW.weapon.elements, U = LUA * 3, F = LFA * 3, H = LHA * 3; const zx = m[8], zy = m[9], zz = m[10], sg = this.solG; this.solG = 'sap'; this.bilek('L', zx, zy, zz, null, 0, 0, 1);
    for (let t = 0; t < 2; t++) {
      don(V1, 0, q, LHA * 4, el.O[0] - el.H[0], el.O[1] - el.H[1], el.O[2] - el.H[2]); const hx = m[12] + m[8] * d - V1[0] - P[U], hy = m[13] + m[9] * d - V1[1] - P[U + 1], hz = m[14] + m[10] * d - V1[2] - P[U + 2], a = hypot(P[F] - P[U], P[F + 1] - P[U + 1], P[F + 2] - P[U + 2]), b = hypot(P[H] - P[F], P[H + 1] - P[F + 1], P[H + 2] - P[F + 2]), l0 = hypot(hx, hy, hz) || 1, l = min(l0, (a + b) * 0.985), ca = (a * a + l * l - b * b) / (2 * a * l);
      const ux = hx / l0, uy = hy / l0, uz = hz / l0; let px = P[F] - P[U] + 0.05, py = P[F + 1] - P[U + 1] - 0.12, pz = P[F + 2] - P[U + 2]; const k = px * ux + py * uy + pz * uz; px -= ux * k; py -= uy * k; pz -= uz * k; const n = hypot(px, py, pz) || 1, c = a * max(-1, min(1, ca)), s = a * sqrt(max(0, 1 - ca * ca)) / n, ex = ux * c + px * s, ey = uy * c + py * s, ez = uz * c + pz * s;
      const don2 = (x, y, z, X, Y, Z, L) => { qA.setFromUnitVectors(vA.set(x, y, z).normalize(), vB.set(X, Y, Z).normalize()); qt(Q1, 0, qA); for (const i of L) { mul(Q2, 0, Q1, 0, q, i * 4); q.set(Q2, i * 4); } }; const f = [P[H] - P[F], P[H + 1] - P[F + 1], P[H + 2] - P[F + 2]];
      don2(P[F] - P[U], P[F + 1] - P[U + 1], P[F + 2] - P[U + 2], ex, ey, ez, [LUA]); don2(...f, ux * l - ex, uy * l - ey, uz * l - ez, [LFA, LHA]); this.fk(S); this.bilek('L', zx, zy, zz, null, 0, 0, 1);
    } this.solG = sg;
  }
  // Portre: karakter bir an durur, resmi çizilir; geri dönen işlev o anki hareketi yerine koyar
  portre() {
    const sv = {}, S = new Durus().al(this.S), X = new Durus().al(this.X); for (const k in this) if (typeof this[k] === 'number') sv[k] = this[k]; this.gT = this.gS; this.faz = 0; kur(this, 1, { s: 'idle', v: 0 }); this.kare = true;
    return () => { Object.assign(this, sv); this.S.al(S); this.X.al(X); this.fk(this.S); this.kare = true; };
  }
  basYeri(v) { return v.fromArray(this.P, BAS * 3).applyMatrix4(this.r.root.matrixWorld); }
  // Binerken silah sırta asılır: kısa silahın kabzası sağ omuzda, uzun olan sırtta çapraz durur, yay kirişi göğse bakar
  sirta() {
    const { r, D, S, P } = this, q = S.q, b = SP2; Q2.set(D.asagi.subarray(b * 4, b * 4 + 4)); Q2[0] = -Q2[0]; Q2[1] = -Q2[1]; Q2[2] = -Q2[2]; mul(Q1, 0, q, b * 4, Q2, 0); qA.fromArray(Q1); don(V1, 0, q, b * 4, 0, D.p0[1] - D.p0[b * 3 + 1], -D.p0[b * 3 + 2]); vA.set(P[b * 3] + V1[0], P[b * 3 + 1] + V1[1], P[b * 3 + 2] + V1[2]); M1.compose(vA, qA, BIR);
    const uzun = (r.boy?.[1] || 0.8) > 1.15; for (const [n, x] of [['weapon', -1], ['off', 1]]) { const yay = n === 'off' && this.solG === 'yay'; if (yay) { vC.set(0, 0, -1); vB.set(0.5, 0.86, 0); vA.crossVectors(vB, vC); } else { vC.set(-x * 0.5, uzun ? 0.86 : -0.86, -0.04).normalize(); vA.set(0, 0, -1).addScaledVector(vC, 0.04).normalize(); vB.crossVectors(vC, vA); } mA.makeBasis(vA, vB, vC); if (yay) mA.setPosition(0.02, 0.3, -0.2); else if (uzun) mA.setPosition(-x * -0.1, 0.02, -0.22); else mA.setPosition(x * 0.19, 0.52, -0.19); this.MW[n].multiplyMatrices(M1, mA); r[n].matrixWorld.multiplyMatrices(r.root.matrixWorld, this.MW[n]); }
  }
  parmak(y) { // kavrayış değişmedikçe parmakların ele göre yeri de değişmez
    const el = this.D.el[y], k = this.kav[y]; if (abs(k - this.elK[y]) < 0.5) return this.elM[y]; this.elK[y] = k; const M = (this.elM[y] ??= el.P.map(() => new T.Matrix4())); let u = null; el.P.forEach((p, i) => { const a = -k * p.k * PI / 180 * (i < 3 ? -1 : 1); qA.setFromAxisAngle(vA.set(...p.ek), a); vB.set(...p.p); vC.copy(vB).applyQuaternion(qA); M1.compose(vB.sub(vC), qA, BIR); M[i].copy(p.s ? u : M0).multiply(M1); u = M[i]; }); return M;
  }
  // Ekran kartına giden dizi. Oyuncu dışındakilerin duruşu çizilmeden hemen önce kendiliğinden hesaplanır
  ciz() {
    const r = this.r, D = this.D, now = performance.now(), dt = min(0.05, (now - (this.sonT ?? now)) / 1000); this.sonT = now; if (!this.kare && !this.surulen) this.kendi(dt); this.kare = false; const B = this.isk.boneMatrices, q = this.S.q, P = this.P, p0 = D.p0;
    for (let i = 0; i < NB; i++) { const a = D.sira[i] * 16; matris(B, a, q, i * 4); don(V1, 0, q, i * 4, p0[i * 3], p0[i * 3 + 1], p0[i * 3 + 2]); B[a + 12] = P[i * 3] - V1[0]; B[a + 13] = P[i * 3 + 1] - V1[1]; B[a + 14] = P[i * 3 + 2] - V1[2]; }
    for (const [y, ha] of [['L', LHA], ['R', RHA]]) { const M = this.parmak(y); M1.fromArray(B, D.sira[ha] * 16); M.forEach((m, i) => { mA.multiplyMatrices(M1, m).toArray(B, D.el[y].P[i].i * 16); }); }
    if (D.pel0 && this.sec?.pelerin) this.pelerin(dt, B); const e = this.nEk * 16; this.MW.weapon.toArray(B, e); this.MW.off.toArray(B, e + 16); if (r.weapon.scale.x < 0.01) B.fill(0, e, e + 15), B.fill(0, e + 16, e + 31); /* elde olta ya da kazma var */ this.MW.shield.toArray(B, e + 32); B.copyWithin(e + 48, D.sira[SP2] * 16, D.sira[SP2] * 16 + 16); B.copyWithin(e + 64, D.sira[PEL] * 16, D.sira[PEL] * 16 + 16);
  }
  // Pelerin: her sütun üstten asılı bir ip gibi sallanır; koşunun rüzgârıyla geriye açılır, bacaklara ve sırta girmez, omzun üstüne kalkmaz.
  // Benzetim bedenin kendi uzayında yürür: kare hızı ya da ani hızlanma kumaşı savuramaz, hareket yalnızca yumuşatılmış bir rüzgâr olarak gelir
  pelerin(dt, B) {
    const D = this.D, { P: P0, h } = D.pel0, r = this.r, N = PB * (PR + 1), q = this.S.q, P = this.P, e = r.root.matrixWorld.elements, ol = 1 / (e[0] * e[0] + e[1] * e[1] + e[2] * e[2]), c = (this.cp ??= { x: new Float32Array(N * 3), y: new Float32Array(N * 3), ilk: true, r: new Float32Array(3), w: 0, on: new Float32Array(4) });
    const kemik = (b, p, o) => { don(o, 0, q, b * 4, p[0] - D.p0[b * 3], p[1] - D.p0[b * 3 + 1], p[2] - D.p0[b * 3 + 2]); o[0] += P[b * 3]; o[1] += P[b * 3 + 1]; o[2] += P[b * 3 + 2]; }, aci = atan2(e[8], e[10]);
    for (let i = 0; i < N; i++) { if (i >= PB && !c.ilk) break; kemik(SP2, P0[i], V1); for (let k = 0; k < 3; k++) { c.x[i * 3 + k] = V1[k]; if (i >= PB) c.y[i * 3 + k] = V1[k]; } }
    if (dt > 0) {
      let hx = (e[12] - c.on[0]) / dt, hy = (e[13] - c.on[1]) / dt, hz = (e[14] - c.on[2]) / dt, da = aci - c.on[3]; da -= round(da / (PI * 2)) * PI * 2; const hiz = hypot(hx, hy, hz); if (c.ilk || hiz > 22) { hx = hy = hz = 0; da = 0; } hy = max(-3, min(3, hy));
      const yum = 1 - exp(-7 * dt), tx = (hx * e[0] + hy * e[1] + hz * e[2]) * ol, ty = (hx * e[4] + hy * e[5] + hz * e[6]) * ol, tz = (hx * e[8] + hy * e[9] + hz * e[10]) * ol; c.r[0] += (tx - c.r[0]) * yum; c.r[1] += (ty - c.r[1]) * yum; c.r[2] += (tz - c.r[2]) * yum; c.w += (max(-9, min(9, da / dt)) - c.w) * yum;
    }
    c.on[0] = e[12]; c.on[1] = e[13]; c.on[2] = e[14]; c.on[3] = aci; c.ilk = false;
    const t = performance.now() / 1000, ad = min(6, max(1, Math.ceil(dt / 0.017))), hh = min(dt, 0.1) / ad, esinti = sin(t * 1.7) * 0.5 + sin(t * 2.9 + 1) * 0.35, sv = hypot(c.r[0], c.r[2]), ku = sv > 0.01 ? min(6.2, sv * 1.25) / sv : 0, dal = min(1, sv / 5);
    const Gx = -9 * e[1] * ol, Gy = -9 * e[5] * ol, Gz = -9 * e[9] * ol, sur = exp(-3.4 * hh);
    for (let s = 0; s < ad && dt > 0; s++) {
      for (let i = PB; i < N; i++) { const a = i * 3, sira = (i / PB) | 0, dl = sin(t * 7.5 - sira * 1.15 + (i % PB) * 0.6) * dal * 2.4, x = c.x[a], z = c.x[a + 2], w2 = min(7, c.w * c.w * 0.16);
        const ax = Gx - c.r[0] * ku - c.w * z * 1.5 + x * w2 + esinti * 0.18 * sin(i * 1.3), ay = Gy - max(-2.5, min(2.5, c.r[1])) * 1.1, az = Gz - c.r[2] * ku + c.w * x * 1.5 + z * w2 + dl - 0.5 * (1 + esinti * cos(i * 1.7) * 0.5);
        const y = c.x[a + 1], vx = (x - c.y[a]) * sur, vy = (y - c.y[a + 1]) * sur, vz = (z - c.y[a + 2]) * sur; c.y[a] = x; c.y[a + 1] = y; c.y[a + 2] = z; c.x[a] = x + vx + ax * hh * hh; c.x[a + 1] = y + vy + ay * hh * hh; c.x[a + 2] = z + vz + az * hh * hh; }
      // Kumaşın katılığı: aralık bir öncekinin doğrultusuna yaklaşır, köşe yapmaz
      for (let i = PB * 2; i < N; i++) { const a = i * 3, u = a - PB * 3, w = u - PB * 3, k = 1 - exp(-22 * hh); for (let j = 0; j < 3; j++) { const d = (c.x[u + j] * 2 - c.x[w + j] - c.x[a + j]) * k; c.x[a + j] += d; c.y[a + j] += d; } }
      for (let it = 0; it < 3; it++) for (let i = PB; i < N; i++) { const a = i * 3, u = a - PB * 3; let dx = c.x[a] - c.x[u], dy = c.x[a + 1] - c.x[u + 1], dz = c.x[a + 2] - c.x[u + 2], l = hypot(dx, dy, dz) || 1; const enaz = Gy < -6 ? -0.42 * l : l; if (dy > enaz) { dy = enaz; l = hypot(dx, dy, dz) || 1; } const o = h / l; let lx = c.x[u] + dx * o, ly = c.x[u + 1] + dy * o, lz = c.x[u + 2] + dz * o;
        // Sütun genişliğini korur, sırtın ve bacakların arkasında kalır
        lx += (P0[i][0] - lx) * 0.12; let ark = this.sirtZ(lx, ly) - 0.035; if (i % PB !== 1) ark += 0.05; if (lz > ark) lz += (ark - lz) * 0.8; if (ly < 0.05) ly = 0.05; c.x[a] = lx; c.x[a + 1] = ly; c.x[a + 2] = lz; }
    }
    // Her aralık bir kemik: yönü iki nokta arasından, dönüşü gövdenin sırtından
    const yer = (i, o) => o.fromArray(c.x, i * 3);
    for (let r_ = 0; r_ < PR; r_++) for (let k = 0; k < PB; k++) { const i = r_ * PB + k, j = i + PB; yer(i, vA); yer(j, vB); vC.set(P0[j][0] - P0[i][0], P0[j][1] - P0[i][1], P0[j][2] - P0[i][2]).normalize(); vB.sub(vA).normalize(); qA.setFromUnitVectors(vC, vB); qt(Q1, 0, qA); // gövdenin dönüşü yatayda pelerine de geçer
      const a = (this.nPel + i) * 16; matris(B, a, Q1, 0); don(V1, 0, Q1, 0, P0[i][0], P0[i][1], P0[i][2]); B[a + 12] = vA.x - V1[0]; B[a + 13] = vA.y - V1[1]; B[a + 14] = vA.z - V1[2]; }
  }
  // Verilen yükseklikte sırtın ya da geride kalan bacağın derinliği
  sirtZ(x, y) { const P = this.P, b = (a, c, k) => { const y0 = P[a * 3 + 1], y1 = P[c * 3 + 1], t = max(0, min(1, (y - y0) / (y1 - y0 || 1))); const bx = P[a * 3] + (P[c * 3] - P[a * 3]) * t, bz = P[a * 3 + 2] + (P[c * 3 + 2] - P[a * 3 + 2]) * t, d = min(1, abs(x - bx) / (k * 1.7)); return bz - k * sqrt(max(0, 1 - d * d)); }; const ust = y > P[1] - 0.16 ? b(PEL, SP2, 0.17) : 0; if (y > P[1] + 0.1) return ust; const dz = min(P[LCA * 3 + 1], P[RCA * 3 + 1]), g = y > dz - 0.1 ? min(b(LTH, LCA, 0.13), b(RTH, RCA, 0.13)) : 0, a = y < dz + 0.1 ? min(b(LCA, LFO, 0.11), b(RCA, RFO, 0.11)) : 0, w = yum(y, dz - 0.1, dz + 0.1), alt = w >= 1 ? g : w <= 0 ? a : a + (g - a) * w, u = yum(y, P[1] - 0.16, P[1] + 0.1); return alt + (ust - alt) * u; }
  // Kendi başına yürüyen kahramanlar (yol arkadaşları, öteki savaşçılar): hızı yerinden, hareketi eski eklemlerden anlaşılır
  kendi(dt) {
    const r = this.r, D = this.D, o = r.root.position; this.lx ??= o.x; this.lz ??= o.z; const v = dt > 0.001 ? min(7, hypot(o.x - this.lx, o.z - this.lz) / dt) : 0; this.lx = o.x; this.lz = o.z; this.v += (v - this.v) * (1 - exp(-8 * dt)); this.t += dt; const m = yum(this.v, 0.12, 0.6); this.faz += dt * this.v / cevrim(D, max(0.3, this.v)); eskiOku(r); const X = this.X; oku(D, (D.kadin ? 'f' : 'm') + '.dur', salin((D.kadin ? 'f' : 'm') + '.dur', this.t), X); if (m > 0.01) X.kar(yuru(D, this.v, this.faz, dA), m); eski(D, r, dE);
    const kal = (a) => yum(max(abs(a.rotation.x), abs(a.rotation.z)), 0.55, 0.95), aR = kal(r.armR), aL = kal(r.armL), is = max(aR, aL), hi = this.isW = (this.isW || 0) + (is - (this.isW || 0)) * (1 - exp(-9 * dt)); X.kar(dE, hi, UST); X.kar(dE, hi * (1 - m), ALT); this.bitir(dt, { silah: hi, sol: this.solG === 'yay' ? hi : 0, bas: 1 - m });
  }
}
const BIR = new T.Vector3(1, 1, 1), M0 = new T.Matrix4(), mA = new T.Matrix4();
function matris(B, a, q, i) { const x = q[i], y = q[i + 1], z = q[i + 2], w = q[i + 3], x2 = x + x, y2 = y + y, z2 = z + z, xx = x * x2, xy = x * y2, xz = x * z2, yy = y * y2, yz = y * z2, zz = z * z2, wx = w * x2, wy = w * y2, wz = w * z2; B[a] = 1 - yy - zz; B[a + 1] = xy + wz; B[a + 2] = xz - wy; B[a + 3] = 0; B[a + 4] = xy - wz; B[a + 5] = 1 - xx - zz; B[a + 6] = yz + wx; B[a + 7] = 0; B[a + 8] = xz + wy; B[a + 9] = yz - wx; B[a + 10] = 1 - xx - yy; B[a + 11] = 0; B[a + 15] = 1; }
// Elde ve sırtta taşınanlar tek ağda toplanır; her parça kendi kemiğine bağlıdır. Yüzey türü harften gelir (geo.js KIND)
const TUR = [[9, 0.5, 0], [5, 0.62, 0], [3, 0.55, 0], [1, 0.42, 1], [8, 0.4, 1], [6, 0.8, 0], [9, 0.75, 0], [9, 0.5, 0], [6, 0.6, 0], [4, 0.45, 0], [9, 0.25, 0]], lin = (v) => (v <= 0.0031 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);
// Miğfer ve kukuleta altında saç çizilmez (1: kukulete, yalnız dışarı taşan uzun saç; 2: miğfer, bütün saç)
function sacsiz(D, d) {
  D.bs ??= {}; if (D.bs[d]) return D.bs[d]; const g = new T.BufferGeometry(), b = D.bg, K = D.K, hy = D.p0[BAS * 3 + 1], hz = D.p0[BAS * 3 + 2]; for (const a in b.attributes) g.setAttribute(a, b.attributes[a]); const gz = (v) => K.x[v * 2 + 1] > 150 && (d === 2 ? K.p[v * 3 + 1] > hy - 0.02 || K.p[v * 3 + 2] < hz + 0.02 : K.p[v * 3 + 2] < hz + 0.045 || K.p[v * 3 + 1] < hy);
  const o = [], y = []; for (const [i0, n] of D.h.kl) { const s = o.length; for (let i = i0; i < i0 + n; i += 3) if (!gz(K.i[i])) o.push(K.i[i], K.i[i + 1], K.i[i + 2]); y.push([s, o.length - s]); } g.setIndex(new T.BufferAttribute(new Uint16Array(o), 1)); g.userData = { shared: true, tut: true, y }; return (D.bs[d] = g);
}
const BASO = { w: [0, 1.6542, 0.0081, 0.1967, 0.2233, 0.24, 0.011], a: [0, 1.6451, 0.0083, 0.1983, 0.228, 0.2328, 0.0065], m: [0, 1.653, 0.0083, 0.1913, 0.2082, 0.221, 0.0125] }; // başlıkların çizildiği başların ölçüsü: genişlik, tepe, derinlik, orta
function basOlcu(D) { if (D.bo) return D.bo; const K = D.K, hy = D.p0[BAS * 3 + 1], hz = D.p0[BAS * 3 + 2]; let x0 = 9, x1 = -9, z0 = 9, z1 = -9, t = 0; for (let v = 0; v < K.x.length / 2; v++) { if (K.x[v * 2 + 1] > 50 || K.p[v * 3 + 1] < hy + 0.08) continue; const [x, y, z] = [K.p[v * 3], K.p[v * 3 + 1] - hy, K.p[v * 3 + 2] - hz]; x0 = min(x0, x); x1 = max(x1, x); z0 = min(z0, z); z1 = max(z1, z); t = max(t, y); } return (D.bo = [x1 - x0, t, z1 - z0, (z0 + z1) / 2]); }
function birlestir(L, n0, D, bas) {
  const KB = bas ? BSL.h.blok.filter(bas.gor) : [], G = BSL.G; let nv = L.reduce((s, q) => s + q[1].p.length / 3, 0), ni = L.reduce((s, q) => s + q[1].i.length, 0); const kv = KB.reduce((s, q) => s + q.n, 0), ki = [0, 1, 2].map((d) => KB.reduce((s, q) => s + q.l[d][1], 0)); const nk = nv, nt = nv + kv, P = new Float32Array(nt * 3), N = new Float32Array(nt * 3), U = new Int16Array(nt * 2).fill(32767), C = new Uint8Array(nt * 4), M = new Uint8Array(nt * 4), S = new Uint8Array(nt * 4), W = new Uint8Array(nt * 4), I = new (nt > 65535 ? Uint32Array : Uint16Array)(ni * 3 + ki[0] + ki[1] + ki[2]); let v0 = 0, i0 = 0;
  for (const [k, b] of L) { const n = b.p.length / 3; P.set(b.p, v0 * 3); N.set(b.n, v0 * 3); for (let v = 0; v < n; v++) { const a = (v0 + v) * 4, q = v * 4, g = b.c[q + 3], isik = g > 1.5, t = TUR[b.k ? b.k[q] : g > 0.3 ? 3 : 2] || TUR[2], met = isik ? 1 : max(t[2], g > 0.55 ? 1 : 0), cu = b.k ? b.k[q + 1] / 255 : 0.5; for (let j = 0; j < 3; j++) C[a + j] = max(0, min(1, lin(max(0, b.c[q + j])))) * 255; C[a + 3] = isik ? 255 : met * 200; M[a] = (met && !t[2] ? 1 : t[0]) + (b.sil && met ? (b.ndr ? 64 : 80) : 0); M[a + 1] = (met ? 0.38 : t[1]) * 255; M[a + 2] = 255 * min(1, 0.45 + cu * 1.1); M[a + 3] = 255 * max(0, min(1, (cu - 0.52) * 2.6)); if (b.ag) for (let j = 0; j < 4; j++) { S[a + j] = b.ag[j]; W[a + j] = b.ag[4 + j]; } else { S[a] = n0 + k; W[a] = 255; } } for (let i = 0; i < b.i.length; i++) I[i0 + i] = b.i[i] + v0; v0 += n; i0 += b.i.length; }
  // Başlık: kendi çizildiği baştan bu karakterin başına ölçeklenir. Miğfer biraz derin durur ki burun ucu burunluğu delmesin
  const yer = []; if (KB.length) { const o = basOlcu(D), e = BASO[bas.f], h = [0, 1, 2].map((j) => D.p0[BAS * 3 + j]), sx = o[0] / e[3], sy = o[1] / e[4], sz = o[2] / e[5] * (bas.f === 'w' ? 1.055 : 1); for (const q of KB) { const b = bas.boya(q); yer.push(v0 - q.v); for (let v = q.v; v < q.v + q.n; v++, v0++) { P[v0 * 3] = G.p[v * 3] * sx; P[v0 * 3 + 1] = G.p[v * 3 + 1] * sy + h[1]; P[v0 * 3 + 2] = (G.p[v * 3 + 2] - e[6]) * sz + o[3] + h[2]; for (let j = 0; j < 3; j++) N[v0 * 3 + j] = G.nr[v * 3 + j] / 32767; U[v0 * 2] = G.u[v * 2]; U[v0 * 2 + 1] = G.u[v * 2 + 1]; const a = v0 * 4; for (let j = 0; j < 4; j++) { C[a + j] = b[j]; S[a + j] = G.b[v * 4 + j]; W[a + j] = G.w[v * 4 + j]; } M[a] = b[4]; M[a + 1] = b[5]; M[a + 2] = G.x[v * 2]; M[a + 3] = min(255, G.x[v * 2 + 1] * b[6]); } } }
  const y = []; let at = 0; for (let d = 0; d < 3; d++) { const s = at; if (d) I.copyWithin(at, 0, ni); at += ni; KB.forEach((q, j) => { const [a, n] = q.l[d]; for (let i = 0; i < n; i++) I[at++] = G.i[a + i] + yer[j]; }); y.push([s, at - s]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('kuv', new T.BufferAttribute(U, 2)); g.setAttribute('skinIndex', new T.BufferAttribute(S, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(W, 4, true)); g.setAttribute('bc', new T.BufferAttribute(C, 4, true)); g.setAttribute('bd', new T.BufferAttribute(M, 4)); g.setIndex(new T.BufferAttribute(I, 1)); g.userData.y = y; g.setDrawRange(...y[0]); return g;
}
// Hazır modeller alnı ve enseyi saçın altında sayıp kapkara gölgelemişti: açıkta kalan ten yukarı doğru aydınlanır
function acikTen({ p, x }) {
  let y0 = 9, y1 = -9; const n = x.length / 2; for (let i = 0; i < n; i++) if (x[i * 2 + 1] < 50) { y0 = min(y0, p[i * 3 + 1]); y1 = max(y1, p[i * 3 + 1]); }
  for (let i = 0; i < n; i++) if (x[i * 2 + 1] < 50) { const h = (p[i * 3 + 1] - y0) / (y1 - y0), t = max(218 * yum(h, 0.5, 0.66), p[i * 3 + 2] < 0.05 ? 150 : 34); if (x[i * 2] < t) x[i * 2] = t; }
}
const donSaf = (p, a) => { const c = cos(a), s = sin(a), x = p[0], z = p[2]; p[0] = x * c + z * s; p[2] = z * c - x * s; };
export { donSaf, oku, yuru, eski, eskiOku, salin, sapma, dA, dB, dC, dE, YUR, ALT, UST, GOV, KOLR, KOLL, E as ESKI, PEL as KPEL, SP as KSP, SP1 as KSP1, SP2 as KSP2, BOY as KBOY, BAS as KBAS, eksen, mul, don, kar1, yum };
