// Zırh süsleri: her takımın uzaktan tanınan omuz, sırt ve miğfer biçimi. Parçalar silahla aynı ağa yazılır, ek çizim çağrısı olmaz.
// Omuz süsleri sol omuz eklemine göre çizilir (x dışa, y yukarı, z öne), sağa aynalanır. o: takımın renkleri (zirh.js)
import * as T from '../vendor/three.module.min.js';
import { kit, mirror, lerp, sin, cos, PI, abs, max } from './kit.js';
import { horn, shard } from './arms.js';
import { ITEMS } from './data.js';
import { parca } from './zirh.js';
import { TAKIM } from './takim.js';
const TAU = PI * 2, acik = (h, k) => '#' + new T.Color(h).lerp(new T.Color('#fff'), k).getHexString(), koyu = (h, k) => '#' + new T.Color(h).multiplyScalar(k).getHexString();
// Yassı bıçak: kökten uca daralan, ortası sırtlı plaka
const bicak = (k, a, b, c, w, o) => { const X = (u) => [0, 1, 2].map((i) => (1 - u) * (1 - u) * a[i] + 2 * u * (1 - u) * b[i] + u * u * c[i]), n = o.n || 6; for (const s of [1, -1]) k.sheet((u, v) => { const p = X(v), q = X(Math.min(1, v + 0.02)), r = X(max(0, v - 0.02)), d = [q[0] - r[0], q[1] - r[1], q[2] - r[2]], l = Math.hypot(...d) || 1, W = w * Math.pow(max(0, 1 - v), 0.7) * (0.75 + 0.6 * sin(Math.min(1, v * 1.6) * PI)) + 0.0008, e = (o.yon || [0, 0, 1]), sx = u - 0.5; return [p[0] + e[0] * sx * W * 2 + s * o.dik[0] * W * o.kal * (0.5 - abs(sx)) * 2, p[1] + e[1] * sx * W * 2 + s * o.dik[1] * W * o.kal * (0.5 - abs(sx)) * 2, p[2] + e[2] * sx * W * 2 + s * o.dik[2] * W * o.kal * (0.5 - abs(sx)) * 2]; }, { c: o.c, m: o.m ?? 1, tc: o.tc || o.c, tm: o.tm ?? o.m ?? 1, r: o.tc ? [0.14, 0.14, 0, 0] : [0, 0, 0, 0], lip: 0.0005, nu: 2, nv: n, t: 0, bk: false, ao: false, wear: 0.6, o: [a[0] - s * o.dik[0], (a[1] + c[1]) / 2 - s * o.dik[1], a[2] - s * o.dik[2]] }); };
const YAN = { dik: [0, 0, 1], yon: [0.85, -0.5, 0], kal: 0.3 }, DIS = { dik: [0.8, 0.6, 0], yon: [0, 0, 1], kal: 0.35 };
const tas = (k, p, r, c) => { k.blob(p, [r, r * 1.15, r], { c, m: 1.9, e: 1, n: 8, k: 5 }); };
// Kalkık boyun siperi: omzun iç yanında, boynu darbeden korur
const siper = (k, o, h = 0.1, x = 0.035) => k.sheet((u, v) => { const a = lerp(-1.05, 1.05, u); return [x + 0.075 * (1 - cos(a)) - 0.02 * v, 0.07 + v * h * (0.55 + 0.45 * cos(a)), sin(a) * 0.105 - 0.01]; }, { c: o.m, m: 1, tc: o.g, tm: 1, r: [0, 0, 0, 0.16], lip: 0.004, nu: 8, nv: 3, t: 0.008, ao: false, o: [-0.2, 0.1, 0] });
const OMUZ = {
  muhafiz: (k, o) => { siper(k, o, 0.085); for (const z of [-0.06, 0, 0.06]) k.stud([0.1, 0.098 - abs(z) * 0.25, z - 0.01], 0.011, o.g); },
  // Üç kat metal tüy, yukarı ve geriye süpürülür
  kanat: (k, o) => { siper(k, o, 0.075); for (let i = 0; i < 4; i++) bicak(k, [0.085 - i * 0.004, 0.075, 0.03 - i * 0.022], [0.13 + i * 0.012, 0.17 - i * 0.018, -0.015 - i * 0.03], [0.125 + i * 0.03, 0.29 - i * 0.055, -0.085 - i * 0.038], 0.026, { ...DIS, c: i % 2 ? koyu(o.m, 0.86) : o.m, tc: o.g }); k.blob([0.085, 0.085, 0.045], [0.032, 0.028, 0.03], { c: o.g, m: 1, e: 0.7, n: 10, k: 6 }); tas(k, [0.1, 0.098, 0.058], 0.017, o.t); },
  // Pençeden çıkan kristal kümesi
  kristal: (k, o) => { const a = acik(o.t, 0.55); for (const [x, z, u, r, w] of [[0.03, -0.02, 0.25, 0.1, 0.034], [0.06, 0.035, 0.17, 0.24, 0.026], [0.07, -0.075, 0.17, 0.3, 0.026], [0.09, 0.0, 0.12, 0.6, 0.02]]) shard(k, [0.07 + x * 0.35, 0.07, z * 0.7], [0.07 + x + sin(r) * u * 0.55, 0.075 + cos(r) * u, z * 1.5], w, o.t, a, { n: 5, sq: 0.8, m: 1.62, mid: 0.6 }); for (let i = 0; i < 4; i++) { const b = i / 4 * TAU + 0.6; k.tube([[0.08 + cos(b) * 0.055, 0.068, sin(b) * 0.055 - 0.01], [0.082 + cos(b) * 0.062, 0.1, sin(b) * 0.062 - 0.01], [0.085 + cos(b) * 0.032, 0.14, sin(b) * 0.032 - 0.01]], (u) => 0.0125 * (1 - u * 0.7), { c: o.g, m: 1, n: 5, k: 5 }); } },
  // Kıvrık boynuzlar, aralarında kor
  boynuz: (k, o) => { horn(k, [[0.07, 0.07, 0.03], [0.15, 0.14, 0.045], [0.16, 0.235, 0.02], [0.1, 0.3, -0.02]], 0.036, koyu(o.m, 0.75), o.g, { m: 0.8, n: 10, ridge: 0.08 }); horn(k, [[0.1, 0.055, -0.045], [0.185, 0.09, -0.06], [0.215, 0.16, -0.09]], 0.027, koyu(o.m, 0.75), o.g, { m: 0.8, n: 7, ridge: 0.08 }); for (const [x, y, z] of [[0.085, 0.092, 0.0], [0.115, 0.082, -0.02], [0.06, 0.088, -0.04]]) shard(k, [x, y - 0.02, z], [x + 0.012, y + 0.035, z - 0.008], 0.014, o.t, acik(o.t, 0.5), { n: 5, m: 1.9 }); },
  // Gölge: geriye yatan üç ince bıçak
  bicak: (k, o) => { for (let i = 0; i < 3; i++) bicak(k, [0.06 + i * 0.022, 0.08 - i * 0.008, 0.02 - i * 0.03], [0.1 + i * 0.05, 0.2 - i * 0.03, -0.02 - i * 0.03], [0.11 + i * 0.06, 0.31 - i * 0.07, -0.1 - i * 0.025], 0.023, { ...DIS, c: o.m, tc: o.t, tm: 1.7 }); tas(k, [0.082, 0.1, 0.042], 0.017, o.t); },
  // Kaya: köşeli kehribar bloklar
  kaya: (k, o) => { for (const [x, y, z, r, e] of [[0.075, 0.09, 0.03, 0.05, 0.3], [0.1, 0.08, -0.05, 0.045, 0.9], [0.055, 0.12, -0.035, 0.036, 0.6]]) k.blob([x, y, z], [r, r * 0.8, r], { c: o.m, m: 0, e: 0.3, n: 8, k: 6, rot: [e, e * 2, 0.3] }); shard(k, [0.08, 0.09, 0], [0.12, 0.25, -0.01], 0.034, o.t, acik(o.t, 0.45), { n: 5, sq: 0.8, m: 1.66, mid: 0.55 }); shard(k, [0.1, 0.08, -0.06], [0.18, 0.17, -0.09], 0.022, o.t, acik(o.t, 0.45), { n: 5, sq: 0.8, m: 1.66 }); },
  // Hilal: yukarı açılan ay ve taşı
  hilal: (k, o) => { for (const s of [1, -1]) bicak(k, [0.09, 0.085, s * 0.012], [0.12, 0.11, s * 0.13], [0.115, 0.265, s * 0.085], 0.024, { dik: [1, 0, 0], yon: [0, 0.6, 0.8 * s], kal: 0.35, c: o.m, tc: o.g, n: 8 }); tas(k, [0.11, 0.165, 0], 0.024, o.t); k.blob([0.085, 0.082, 0], [0.034, 0.022, 0.04], { c: o.g, m: 1, e: 0.7, n: 10, k: 6 }); },
  // Yelpaze: deniz kabuğu dilimleri ve inci
  kabuk: (k, o) => { for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.42; bicak(k, [0.075, 0.08, sin(a) * 0.02], [0.13, 0.13, sin(a) * 0.09], [0.15, 0.085 + cos(a) * 0.15, sin(a) * 0.16], 0.024, { dik: [0.85, 0.3, 0], yon: [0, -sin(a), cos(a)], kal: 0.4, c: i % 2 ? o.m : acik(o.m, 0.25), tc: o.g }); } tas(k, [0.1, 0.105, 0], 0.024, acik(o.t, 0.5)); },
  // Güneş: ışın gibi açılan altın dilimler
  gunes: (k, o) => { for (let i = 0; i < 5; i++) { const a = -0.25 + i * 0.44, l = i % 2 ? 0.15 : 0.215; bicak(k, [0.085, 0.085, -0.01], [0.085 + sin(a) * l * 0.5, 0.09 + cos(a) * l * 0.5, -0.02], [0.085 + sin(a) * l, 0.09 + cos(a) * l, -0.045], 0.021, { dik: [0, 0, 1], yon: [cos(a), -sin(a), 0], kal: 0.45, c: i % 2 ? o.m : o.g, tc: o.g }); } k.blob([0.088, 0.095, 0.005], [0.036, 0.036, 0.03], { c: o.g, m: 1, e: 0.9, n: 10, k: 6 }); tas(k, [0.092, 0.1, 0.03], 0.021, o.t); },
  // Saz: rüzgârda yatan kızıl tüyler
  saz: (k, o) => { for (let i = 0; i < 7; i++) { const z = 0.055 - i * 0.02; k.lock([[0.065, 0.085, z], [0.12, 0.17 - i * 0.006, z - 0.02], [0.18, 0.18 - i * 0.012, z - 0.07], [0.24 - i * 0.005, 0.11 - i * 0.014, z - 0.13]], 0.021, { up: [0, 1, 0], c: koyu(o.k, 0.9) + '/f', c2: (i % 2 ? o.g : o.t) + '/f', t: 0.22, n: 5 }); } k.blob([0.075, 0.085, 0], [0.032, 0.02, 0.06], { c: o.g, m: 1, e: 0.6, n: 10, k: 6 }); },
  post: (k, o) => { for (let i = 0; i < 11; i++) { const a = i / 11 * PI * 1.25 - 1.95, x = 0.045 + (i % 2) * 0.03, c = cos(a), s = sin(a); k.lock([[x, 0.075, s * 0.03 - 0.01], [x + 0.03 + c * 0.03, 0.112, s * 0.07 - 0.01], [x + 0.06 + c * 0.05, 0.085, s * 0.1 - 0.015], [x + 0.075 + c * 0.075, 0.015, s * 0.125 - 0.02]], 0.03, { up: [0, 1, 0], c: koyu(o.post, 0.75) + '/f', c2: acik(o.post, 0.25) + '/f', t: 0.35, n: 4 }); } },
  // Dalga: kıvrılan tuz tepeleri
  dalga: (k, o) => { siper(k, o, 0.07); for (let i = 0; i < 3; i++) horn(k, [[0.08, 0.075, 0.05 - i * 0.05], [0.15, 0.15 - i * 0.02, 0.05 - i * 0.055], [0.19 - i * 0.01, 0.2 - i * 0.03, 0.035 - i * 0.06], [0.235, 0.155 - i * 0.03, 0.02 - i * 0.06]], 0.028 - i * 0.004, o.m, '#ffffff', { m: 0.7, n: 8, ridge: 0 }); tas(k, [0.08, 0.1, 0.075], 0.016, o.t); },
  // Cam: ince uzun yelpaze
  cam: (k, o) => { for (let i = 0; i < 5; i++) { const a = -0.1 + i * 0.36, l = [0.25, 0.3, 0.24, 0.18, 0.12][i]; shard(k, [0.075, 0.075, 0.03 - i * 0.02], [0.075 + sin(a) * l, 0.08 + cos(a) * l, 0.02 - i * 0.045], 0.024 - i * 0.002, i % 2 ? o.t : o.m, acik(o.t, 0.6), { n: 4, sq: 0.35, m: 1.56, mid: 0.45 }); } k.blob([0.08, 0.08, -0.005], [0.03, 0.02, 0.05], { c: o.g, m: 1, e: 0.6, n: 10, k: 6 }); },
  // Fener: kafes içinde yanan kor, iki yanında karataş bıçak
  fener: (k, o) => { bicak(k, [0.06, 0.08, -0.045], [0.1, 0.22, -0.07], [0.075, 0.34, -0.13], 0.028, { ...DIS, c: o.m, tc: o.g }); bicak(k, [0.11, 0.065, -0.05], [0.2, 0.14, -0.07], [0.23, 0.24, -0.12], 0.024, { ...DIS, c: o.m, tc: o.g }); k.blob([0.095, 0.135, 0.02], [0.027, 0.036, 0.027], { c: o.t, m: 1.95, e: 0.9, n: 8, k: 6 }); for (let i = 0; i < 4; i++) { const b = i / 4 * TAU + 0.78; k.tube([[0.095 + cos(b) * 0.026, 0.08, 0.02 + sin(b) * 0.026], [0.095 + cos(b) * 0.038, 0.135, 0.02 + sin(b) * 0.038], [0.095, 0.192, 0.02]], () => 0.0052, { c: o.g, m: 1, n: 5, k: 4 }); } },
};
// Sırtta, omuzların arkasında yükselen biçim (yalnız efsanevi gövde). Orta düzlemde, boyun köküne göre
const isin = (k, n, a0, r0, f) => { for (let i = 0; i < n; i++) { const a = lerp(-a0, a0, i / (n - 1)); f(sin(a), cos(a), a, i, r0); } };
const SIRT = {
  kristal: (k, o) => isin(k, 7, 1.35, 0.17, (s, c, a, i, r) => { const l = 0.1 + 0.075 * cos(a * 1.1) - (i % 2) * 0.03; shard(k, [s * r, c * r * 0.9 - 0.05, -0.01], [s * (r + l), c * (r + l) - 0.05, -0.05], 0.018, o.t, acik(o.t, 0.55), { n: 4, sq: 0.6, m: 1.6, mid: 0.4 }); }),
  gunes: (k, o) => { k.tube((t) => [sin((t - 0.5) * 3.6) * 0.2, cos((t - 0.5) * 3.6) * 0.2 - 0.04, -0.03], () => 0.009, { c: o.g, m: 1, n: 18, k: 5 }); isin(k, 7, 1.5, 0.2, (s, c, a, i, r) => { const l = i % 2 ? 0.07 : 0.12; bicak(k, [s * r, c * r - 0.04, -0.03], [s * (r + l / 2), c * (r + l / 2) - 0.04, -0.04], [s * (r + l), c * (r + l) - 0.04, -0.05], 0.016, { dik: [0, 0, 1], yon: [c, -s, 0], kal: 0.4, c: o.g, n: 3 }); if (i % 2 === 0) tas(k, [s * r, c * r - 0.04, -0.018], 0.013, o.t); }); },
  kor: (k, o) => { for (const s of [1, -1]) for (let i = 0; i < 3; i++) horn(k, [[s * (0.05 + i * 0.035), -0.06 - i * 0.05, 0], [s * (0.1 + i * 0.05), 0.02 - i * 0.05, -0.09], [s * (0.13 + i * 0.065), 0.13 - i * 0.06, -0.1]], 0.024 - i * 0.003, koyu(o.m, 0.75), o.t, { m: 0.8, m2: 1, n: 7, ridge: 0.07 }); },
  golge: (k, o) => { for (const s of [1, -1]) for (let i = 0; i < 3; i++) bicak(k, [s * 0.05, -0.05 - i * 0.05, -0.01], [s * (0.13 + i * 0.03), 0.04 - i * 0.06, -0.06], [s * (0.2 + i * 0.05), 0.17 - i * 0.1, -0.1], 0.02, { dik: [0, 0, 1], yon: [0.7, -0.7 * s, 0], kal: 0.3, c: o.m, tc: o.t, tm: 1.7 }); },
};
// Miğfer sorgucu: tepeden enseye inen at kılı. Baş eklemine göre
const sorguc = (k, c, c2, y = 0.225) => { for (let i = 0; i < 9; i++) { const u = i / 8, a = lerp(0.65, -1.15, u), Y = 0.1 + cos(a) * (y - 0.1), Z = sin(a) * 0.135 + 0.008; for (const s of [-0.006, 0.006]) k.lock([[s, Y - 0.012, Z], [s * 1.8, Y + 0.075 * cos(a * 0.6), Z - 0.015], [s * 2.6, Y + 0.075, Z - 0.075], [s * 3, Y + 0.02 - u * 0.05, Z - 0.13]], 0.021, { up: [1, 0, 0], c: c + '/f', c2: c2 + '/f', t: 0.45, n: 4 }); } };
const BAS = {
  demir_migfer: (k, o, r) => sorguc(k, koyu(r, 0.8), acik(r, 0.12)), goblin_migferi: (k) => { for (const s of [1, -1]) horn(k, [[s * 0.1, 0.14, 0], [s * 0.18, 0.17, 0.01], [s * 0.2, 0.26, 0.03]], 0.026, '#8a7a56/b', '#efe4c4/b', { n: 7 }); },
  kemik_tac: (k, o, r) => sorguc(k, '#4a2f86', '#9a78e0'),
  ejder_migferi: (k, o) => { for (const s of [1, -1]) { horn(k, [[s * 0.075, 0.2, 0.03], [s * 0.135, 0.25, -0.03], [s * 0.15, 0.27, -0.13], [s * 0.115, 0.35, -0.21]], 0.027, o.m, '#fff0c0', { m: 1, n: 10, ridge: 0.06 }); horn(k, [[s * 0.1, 0.12, -0.02], [s * 0.15, 0.13, -0.08], [s * 0.17, 0.17, -0.15]], 0.017, o.m, '#fff0c0', { m: 1, n: 6, ridge: 0.06 }); } for (let i = 0; i < 4; i++) bicak(k, [0, 0.21 - i * 0.022 * i, 0.03 - i * 0.05], [0, 0.26 - i * 0.022 * i, 0.0 - i * 0.05], [0, 0.285 - i * 0.025 * i, -0.055 - i * 0.055], 0.022, { dik: [1, 0, 0], yon: [0, 0, 1], kal: 0.3, c: o.g, n: 3 }); },
};
const HANGI = { demir_zirh: 'muhafiz', avci_zirhi: 'post', z_kurt: 'post', sovalye_zirhi: 'kanat', kristal_zirh: 'kristal', kor_zirhi: 'boynuz', z_golge: 'bicak', keh_zirh: 'kaya', mor_zirh: 'hilal', tur_zirh: 'kabuk', sus_zirh: 'kanat', yed_zirh: 'gunes', saz_zirh: 'saz', tuz_zirh: 'dalga', cam_zirh: 'cam', sek_zirh: 'fener' }, ARKA = { kristal_zirh: 'kristal', yed_zirh: 'gunes', kor_zirhi: 'kor', sek_zirh: 'kor', z_golge: 'golge', cam_zirh: 'kristal' }, ARMA = { kristal_zirh: 0, sovalye_zirhi: 1, kor_zirhi: 2, z_golge: 3, keh_zirh: 1, mor_zirh: 3, tur_zirh: 0, sus_zirh: 3, yed_zirh: 1, saz_zirh: 2, tuz_zirh: 0, cam_zirh: 0, sek_zirh: 2 };
const OLC = { w: [1, 0, 0], a: [0.86, 0, -0.012], m: [0.86, 0.012, -0.012] };
// Tamponu bağlama duruşundaki yerine taşır
const koy = (b, s, x, y, z) => { const p = Float32Array.from(b.p); for (let i = 0; i < p.length; i += 3) { p[i] = p[i] * s + x; p[i + 1] = p[i + 1] * s + y; p[i + 2] = p[i + 2] * s + z; } return { p, n: b.n, c: b.c, k: b.k, i: b.i }; };
/** Zırhın süslerini [kemik, tampon] olarak verir; işleme ve arma rengini yazar. n: taşınanların ilk kemiği */
export function susle(D, eq, z, n, renk, arma) {
  const L = [], q = z.g, P = D.p0, o = { m: '#a7b3c4', g: '#c9983f', t: '#5ab4ff', k: z.tema[0], post: q.o?.[1] || '#8b8378', ...q }, y = eq.chest in HANGI ? HANGI[eq.chest] : null, [s, dx, dy] = OLC[z.c], C3 = (c) => renk.set(c);
  if (eq.chest === 'avci_zirhi') o.post = '#7d6a4c'; C3(o.g); renk.r = Math.max(renk.r, 0.05);
  // Arma, iki kürek kemiğinin arasından bele kadar durur; kumaş ortasına göre
  if (D.pel0) { let a = 0, b = 0; for (let i = 0; i < 3; i++) { a += D.pel0.P[3 + i][0]; b += D.pel0.P[6 + i][0]; } arma.set((a + b) / 6 * 0.5, P[3 * 3 + 1] - 0.13, 2.7, ARMA[eq.chest] ?? 0); }
  if (y) for (const [i, ayna] of [[7, 0], [11, 1]]) { const b = kit('sus:' + eq.chest, (k) => OMUZ[y](k, o)), f = ayna ? mirror(b) : b; L.push([D.sira[i] - n, koy(f, s, P[i * 3] + (ayna ? -dx : dx), P[i * 3 + 1] + dy, P[i * 3 + 2] + 0.0)]); }
  const a = ARKA[eq.chest]; if (a && !eq.sirtgiz) { const b = kit('susa:' + eq.chest, (k) => SIRT[a](k, o)); L.push([D.sira[3] - n, koy(b, s, 0, P[4 * 3 + 1] + 0.0, P[4 * 3 + 2] - 0.16)]); }
  const h = !eq.basgiz && BAS[eq.head]; if (h && z.h) { const c = z.tema[0], b = kit(`susb:${eq.head}:${c}`, (k) => h(k, { m: '#a7b3c4', g: '#c9983f', ...z.h }, c)); L.push([D.sira[5] - n, koy(b, 1, 0, P[5 * 3 + 1], P[5 * 3 + 2])]); }
  return L;
}
/** Çanta simgesi için: omuz süsleri ve sorguç, eşyanın kendi renkleriyle. Omuzlar (±0.24, 0.43) noktasındadır */
export function simgeSus(id, ekle) {
  const q = parca(id), o = { m: '#a7b3c4', g: '#c9983f', t: '#5ab4ff', k: '#2f4f86', post: id === 'avci_zirhi' ? '#7d6a4c' : q?.o?.[1] || '#8b8378', ...q };
  if (HANGI[id]) { const b = kit('sus:' + id, (k) => OMUZ[HANGI[id]](k, o)); ekle(b, 0.225, 0.4, 0); ekle(mirror(b), -0.225, 0.4, 0); } if (ARKA[id]) ekle(kit('susa:' + id, (k) => SIRT[ARKA[id]](k, o)), 0, 0.5, -0.14); if (BAS[id]) ekle(kit('susb:' + id, (k) => BAS[id](k, o, '#2f4f86')), 0, id === 'demir_migfer' ? 0.1 : 0.02, 0);
}
// Destansı ve üstü silahın rünleri: rengi büyüsünden, yoksa takımından gelir
const RUN = { buz: '#58c8ff', ates: '#ff6a18', simsek: '#b98cff', zehir: '#7dff4a' };
// Kılıç ağzı kabzadan sonra genişler ki uzaktan da okunsun; tampon bir kez hesaplanır
const GEN = new Map(); export const genis = (b, id) => { if (ITEMS[id]?.w && ITEMS[id].w !== 'balta') return b; let q = GEN.get(b); if (!q) { const p = Float32Array.from(b.p); for (let i = 0; i < p.length; i += 3) { const u = Math.min(1, max(0, (p[i + 2] - 0.15) / 0.12)), k = u * u * (3 - 2 * u); p[i] *= 1 + 0.3 * k; p[i + 1] *= 1 + 0.15 * k; if (p[i + 2] > 0.15) p[i + 2] = 0.15 + (p[i + 2] - 0.15) * 1.06; } q = { p, n: b.n, c: b.c, k: b.k, i: b.i }; GEN.set(b, q); if (GEN.size > 40) GEN.delete(GEN.keys().next().value); } return q; };
export const nadir = (id, renk) => { const q = ITEMS[id], v = (q?.r ?? 0) >= 2; if (v) renk.set(TAKIM[id.slice(0, 3)]?.c || RUN[q.elm] || (q.r > 3 ? '#4dffa8' : q.r > 2 ? '#a06bff' : '#3f9bff')).multiplyScalar(q.r > 2 ? 1.5 : 0.7); else renk.set('#000'); return v; };
