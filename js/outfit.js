// Kahramanın yüzü, saçı ve kıyafetleri. Temel kıyafet görsel rehberdeki savaşçıdır:
// lacivert boyunluk, tunç omuzluk, çapraz kayışlı koyu zırh, mavi önlük, deri kuyruklar, kolluk ve çizme.
import { Buf } from './geo.js';
import { arm, neckIcon } from './arms.js';
import { M as MODEL, wrap, move } from './model.js';
import { Kit, kit, mirror, lerp, sm, clamp, V3, turn, sin, cos, PI, min, max, abs, hypot } from './kit.js';
const { add, unit } = V3, TAU = PI * 2;

export const INK = { skin: '#f0bd97/s', hair: '#3a2114/h', hair2: '#6b4228/h', lea: '#5b3a22/l', lea2: '#3a2517/l', lea3: '#75492a/l', tan: '#91633a/l', brz: '#65442a', brz2: '#8c6644', gold: '#a88154', navy: '#173a5c/c', navy2: '#2c5c86/c', navy3: '#0d2135/c', slate: '#3b444c/c', dark: '#3a3431/l', dark2: '#2a2625/l', pants: '#35302f/c', tunic: '#2a4c64/c', steel: '#6f7a88', steel2: '#a4afbd' };
const I = INK, flip = (v) => [-v[0], v[1], v[2]];
const B2 = (...L) => L.flatMap((q) => { const n = q[0] === '-' || q[0] === 'o' ? q[0] : null, a = n ? q[1] : q, r = [...a]; if (a[0] === 'c') { r[1] = flip(a[1]); r[2] = flip(a[2]); } else { r[1] = flip(a[1]); const i = a[0] === 's' ? 5 : 6; if (r[i]) r[i] = [r[i][0], -r[i][1], -r[i][2]]; } return n ? [q, [n, r]] : [q, r]; });
const cut = (a, b, r = 0.012, k = 0.012) => ['-', ['c', a, b, r, r, '#000000', k]];

// ---------- Baş ----------
const headP = (sk, o = {}) => { const j = o.jaw || 1; return [
  ['c', [0, -0.12, -0.02], [0, 0.08, -0.012], 0.074, 0.066, sk, 0.04], ...B2(['c', [0.078, 0.07, -0.03], [0.02, -0.1, 0.045], 0.019, 0.017, sk, 0.03]),
  ['s', [0, 0.24, -0.022], [0.142, 0.15, 0.162], sk, 0.04], ['s', [0, 0.18, 0.03], [0.114, 0.13, 0.11], sk, 0.045], ['s', [0, 0.098, 0.045], [0.074 * j, 0.05, 0.076], sk, 0.045], ['s', [0, 0.05, 0.1], [0.025 * j, 0.022, 0.025], sk, 0.035], ...B2(['c', [0.082 * j, 0.108, 0.0], [0.022, 0.05, 0.097], 0.019, 0.017, sk, 0.03], ['s', [0.074, 0.152, 0.086], [0.03, 0.02, 0.028], sk, 0.035]),
  ['c', [-0.055, 0.218, 0.121], [0.055, 0.218, 0.121], 0.015, 0.015, sk, 0.035], ...B2(['-', ['s', [0.052, 0.182, 0.156], [0.036, 0.022, 0.016], '#000000', 0.03]]),
  ['c', [0, 0.2, 0.134], [0, 0.146, 0.161], 0.008, 0.0115, sk, 0.018], ...B2(['s', [0.0105, 0.139, 0.15], [0.008, 0.0075, 0.011], sk, 0.01]), ['s', [0, 0.094, 0.121], [0.032, 0.017, 0.017], sk, 0.02], ['s', [0, 0.078, 0.122], [0.024, 0.009, 0.012], sk, 0.012],
  ...B2(['s', [0.139, 0.168, -0.014], [0.015, 0.04, 0.027], sk, 0.01, [0, -0.35, -0.12]], ['-', ['s', [0.155, 0.17, -0.004], [0.009, 0.023, 0.014], '#000000', 0.008]])]; };
// Göz, kaş ve dudak: yüzün üstüne çizilmiş ince yamalar. o: iris, brow, anger (kaş eğimi), lid (kapak açıklığı)
export function faceMarks(k, o) {
  const { iris = '#41606a', brow = I.hair, anger = 1, lid = 0.86, lip = '#c08a6c/s' } = o, R = 0.13;
  k.sym((q) => {
    q.F = k.F; const cx = 0.41, cy = 0.179, w = 0.4, up = (t) => 0.0185 * lid * Math.pow(max(0, sin(PI * Math.pow(t, 0.8))), 0.75) + 0.009 * (t - 0.4), dn = (t) => -0.0135 * Math.pow(max(0, sin(PI * t)), 0.8) + 0.007 * (t - 0.4), Y = (t, v) => cy + lerp(up(t), dn(t), v), flat = { ao: false, sh: [0.82, 1.05], t: 0.001, bk: false, wear: 0, R: 0.4 };
    q.patch((u, v) => [cx - w / 2 + u * w, Y(u, v)], { ...flat, c: '#ece6da/s', nu: 10, nv: 4, up: 0.0012 });
    const disc = (r, x0, y0, c, up2, m = 0, n = 12) => q.patch((u, v) => { const a = u * TAU, rr = r * v, x = clamp(x0 + sin(a) * rr / R, cx - w / 2 + 0.004, cx + w / 2 - 0.004), t = (x - cx + w / 2) / w, y = clamp(y0 + cos(a) * rr * 1.06, cy + dn(t), cy + up(t)); return [x, y]; }, { ...flat, sh: [1, 1], c, m, nu: n, nv: 3, cl: true, up: up2 });
    disc(0.0166, cx - 0.03, cy + 0.004, '#10161a/s', 0.0018, 0, 16); disc(0.0134, cx - 0.03, cy + 0.0025, iris + '/s', 0.0023, 0, 16); disc(0.0075, cx - 0.03, cy + 0.0035, '#07080a/s', 0.0028); disc(0.0034, cx + 0.012, cy + 0.0095, '#ffffff', 0.0034, 1.6, 6);
    // Üst kirpik, kapak kıvrımı, alt çizgi
    q.patch((u, v) => { const t = u * 1.08 - 0.02, a = cx - w / 2 + t * w, y = cy + up(clamp(t)) + (t > 1 ? (t - 1) * 0.05 : 0); return [a, y + lerp(0.0082 * (0.4 + u * 0.85) * sin(PI * clamp(u * 0.93 + 0.05)), -0.0012, v)]; }, { ...flat, sh: [1, 1], c: '#1d120d/h', nu: 12, nv: 2, up: 0.0045 });
    q.patch((u, v) => [cx - w * 0.4 + u * w * 0.94, cy + up(0.1 + u * 0.88) + 0.0115 + (v ? -0.0009 : 0.0009)], { ...flat, sh: [1, 1], c: '#a86a4c/s', nu: 8, nv: 1, up: 0.0016 });
    q.patch((u, v) => { const t = 0.3 + u * 0.7; return [cx - w / 2 + t * w, cy + dn(t) + (v ? -0.0012 : 0.0012)]; }, { ...flat, sh: [1, 1], c: '#7a4a34/s', nu: 8, nv: 1, up: 0.0018 });
    // Kaş: burna yakın uç kalın ve aşağıda
    q.patch((u, v) => { const a = cx - w * 0.6 + u * w * 1.22, y = cy + 0.0275 + 0.019 * sin(u * PI * 0.62) * anger - 0.005 * anger + 0.002 * u, th = 0.0155 * (1 - Math.pow(u, 2.2)) * (0.55 + 0.45 * min(1, u * 5)); return [a, y + (0.5 - v) * th * 1.25]; }, { ...flat, sh: [1.05, 0.8], c: brow, nu: 12, nv: 2, up: 0.0062 });
    q.patch((u, v) => { const a = u * TAU, r = v * 0.0042; return [0.085 + sin(a) * r / R * 1.4, 0.1295 + cos(a) * r * 0.7]; }, { ...flat, sh: [1, 1], c: '#6d3a28/s', nu: 6, nv: 1, cl: true, up: 0.0014 });
  });
  k.patch((u, v) => { const x = (u - 0.5) * 2; return [x * 0.2, 0.0905 + (1 - v) * (0.0062 * (1 - x * x) - 0.0018 * Math.exp(-x * x * 30)) - 0.0018 * x * x]; }, { ao: false, sh: [0.95, 0.78], wear: 0, bk: false, t: 0.001, R: 0.4, c: lip, nu: 12, nv: 2, up: 0.0014 });
  k.patch((u, v) => { const x = (u - 0.5) * 2; return [x * 0.2, 0.0885 - v * 0.0078 * (1 - x * x) - 0.0012 * x * x]; }, { ao: false, sh: [0.95, 1.12], wear: 0, bk: false, t: 0.001, R: 0.4, c: lip, nu: 12, nv: 2, up: 0.0016 });
  k.patch((u, v) => { const x = (u - 0.5) * 2; return [x * 0.235, 0.0898 - 0.0022 * x * x + (0.5 - v) * 0.0024 * (1 - x * x * 0.7)]; }, { ao: false, wear: 0, bk: false, t: 0.001, R: 0.4, c: '#5a2c1e/s', nu: 12, nv: 1, up: 0.0024 });
}
// Saç: kafa derisindeki noktadan çıkan, akış yönüne taranmış sivri tutamlar
const SK = [0, 0.245, -0.022], SR = [0.137, 0.142, 0.155];
const onSk = (q) => { const l = hypot(...q); return q.map((v) => v / l); }, skP = (n, l = 0) => SK.map((v, i) => v + n[i] * (SR[i] + l)), skN = (n) => unit(n.map((v, i) => v / SR[i]));
// a yön, e yükseklik (kök), flow akış yönü. Tutam kafayı izler, son bölümü düz savrulur. L kabarıklık, tip uç yüksekliği, free serbest uç payı
export function strand(k, a, e, flow, len, w, o = {}) {
  const f = unit(flow), M = 5, st = len / (M - 1), P = [], L = o.lift ?? 0.02, T = o.tip ?? 0.02, fr = o.free ?? 0.4, b = o.bend || [0, 0, 0]; let q = [sin(a) * cos(e), sin(e), cos(a) * cos(e)], p, t;
  for (let i = 0; i < M; i++) {
    const u = i / (M - 1), n = skN(q), d = V3.dot(f, n);
    if (u <= 1 - fr + 1e-6 || !p) { t = unit(add(f, n, -d)); p = skP(q, i ? L * sin(min(1, u * 1.7) * PI / 2) : -0.008); const z = q.map((v, j) => v * SR[j] + t[j] * st); q = onSk(z.map((v, j) => v / SR[j])); P.push(p); }
    else { const h = (u - (1 - fr)) / fr; t = unit(add(add(t, n, T * 9 * h), b, 1)); p = add(p, t, st); P.push(p); }
  }
  return k.lock(P, w, { up: skN(onSk([sin(a) * cos(e), sin(e), cos(a) * cos(e)])), c: o.c || I.hair, c2: o.c2 || I.hair2, t: o.t || 0.34, n: o.n || 7, root: o.root ?? 0.55, tip: o.br || 1.08, full: 0.45, w0: 0.85 });
}
export function hair(k, o = {}) {
  const c = o.c || I.hair, c2 = o.c2 || I.hair2, j = (i, s = 1) => (((i * 7919 + 13) % 17) / 16 - 0.5) * 2 * s, S = (a, e, f, l, w, q) => strand(k, a, e, f, l, w, { c, c2, ...q });
  if (!o.hat) {
    // Tepe: alından arkaya taranmış, üst üste binen geniş tutamlar; uçları arkada ve yanlarda sivrilir
    for (let i = 0; i < 9; i++) { const a = -1.5 + i * 0.375; S(a, 0.56 + j(i, 0.05), [0.24 + j(i + 3, 0.14) + a * 0.12, 0.25, -1], 0.27 + j(i, 0.03), 0.05, { lift: 0.05, tip: 0.014 + j(i + 1, 0.02), free: 0.3, br: 1.1, t: 0.3 }); }
    for (let i = 0; i < 11; i++) { const a = -2 + i * 0.4; S(a, 0.86 + j(i + 2, 0.06), [0.12 + j(i, 0.3) + sin(a) * 0.45, 0.05, -1], 0.24 + j(i, 0.03), 0.046, { lift: 0.052, tip: 0.03 + j(i + 5, 0.03), free: 0.4, br: 1.14, t: 0.3 }); }
    for (let i = 0; i < 8; i++) { const a = i * PI / 4; S(a, 1.18, [0.1 + j(i + 1, 0.4) + sin(a) * 0.5, -0.1, -0.9 + cos(a) * 0.2], 0.2 + j(i, 0.03), 0.044, { lift: 0.05, tip: 0.04 + abs(j(i, 0.04)), free: 0.42, br: 1.18, t: 0.32 }); }
    for (let i = 0; i < 6; i++) S(PI + (i - 2.5) * 0.42, 0.95, [j(i, 0.4) + (2.5 - i) * -0.16, -0.7, -1], 0.21 + j(i, 0.03), 0.044, { lift: 0.044, tip: 0.05 + j(i + 3, 0.02), free: 0.45, br: 1.14, t: 0.32 });
    // Perçem: ayrım solda, tutamlar sağ kaşa düşer
    for (const [a, e, x, y, l, w, tp] of [[0.36, 0.72, -1, -0.05, 0.2, 0.036, 0], [0.2, 0.68, -1, -0.3, 0.19, 0.036, 0], [0.0, 0.66, -0.9, -0.6, 0.17, 0.036, 0.006], [-0.24, 0.62, -0.7, -0.9, 0.155, 0.034, 0.01], [-0.48, 0.58, -0.45, -1, 0.15, 0.034, 0.01], [-0.74, 0.52, -0.2, -1, 0.15, 0.034, 0.008], [0.5, 0.66, 0.8, -0.6, 0.14, 0.034, 0.012], [0.74, 0.56, 0.35, -1, 0.15, 0.034, 0.008]]) S(a, e, [x, y, 0.1], l, w, { lift: 0.026, tip: tp, free: 0.45, br: 1.1 });
    for (const [a, e, x, z, l, w, tp] of [[0.5, 0.95, 0.5, -1, 0.17, 0.024, 0.09], [-0.5, 1.0, -0.4, -1, 0.17, 0.024, 0.08], [0.1, 1.15, 0.1, -1, 0.16, 0.022, 0.1], [1.3, 0.8, 0.8, -0.7, 0.16, 0.03, 0.06], [-1.3, 0.8, -0.8, -0.7, 0.16, 0.03, 0.06], [2.0, 0.7, 0.8, -0.8, 0.16, 0.03, 0.06], [-2.0, 0.7, -0.8, -0.8, 0.16, 0.03, 0.06]]) S(a, e, [x, 0.3, z], l, w, { lift: 0.05, tip: tp, free: 0.55, br: 1.25 });
    S(0.06, 0.62, [-0.35, -1, 0.1], 0.1, 0.026, { lift: 0.022, tip: 0.006, free: 0.4 }); S(0.22, 0.62, [0.25, -1, 0.1], 0.085, 0.022, { lift: 0.022, tip: 0.01, free: 0.4 });
  }
  // Yanlar ve favoriler
  k.sym((q) => { const Z = (a, e, f, l, w, z) => (o.hat && e > 0.22 ? 0 : strand(q, a, e, f, l, w, { c, c2, ...z })); Z(1.14, 0.2, [0.02, -1, 0.15], 0.135, 0.024, { lift: 0.008, tip: 0 }); Z(1.0, 0.45, [0.1, -0.8, -0.45], 0.17, 0.034, { lift: 0.028, tip: 0.026, free: 0.5 }); Z(1.3, 0.42, [0.05, -0.75, -0.7], 0.18, 0.036, { lift: 0.032, tip: 0.035, free: 0.5 }); Z(1.62, 0.5, [0.15, -0.5, -1], 0.2, 0.038, { lift: 0.036, tip: 0.05, free: 0.5 }); Z(1.9, 0.26, [0.3, -0.5, -1], 0.17, 0.036, { lift: 0.026, tip: 0.045, free: 0.5 }); Z(1.95, 0.0, [0.25, -0.8, -0.8], 0.14, 0.032, { lift: 0.018, tip: 0.035, free: 0.5 }); Z(1.98, -0.25, [0.1, -1, -0.5], 0.11, 0.026, { lift: 0.01, tip: 0.02, free: 0.5 }); });
  // Arka: aşağı inen, uçları dışa savrulan katmanlar
  for (const [n, e, y, l, w, t] of [[7, 0.62, -0.5, 0.22, 0.04, 0.045], [8, 0.3, -0.8, 0.19, 0.038, 0.05], [7, -0.02, -1, 0.16, 0.034, 0.04], [6, -0.34, -1, 0.125, 0.028, 0.02]]) if (!o.hat || e < 0) for (let i = 0; i < n; i++) { const a = PI + (i - (n - 1) / 2) * (2.3 / (n - 1)) + j(i + n, 0.06); S(a, e + j(i, 0.06), [sin(a) * 0.3 + j(i + 4, 0.25), y, cos(a) * 0.4], l + j(i + 2, 0.025), w, { lift: 0.026, tip: t + j(i + 1, 0.02), free: 0.45 }); }
}
export const capP = (c) => [['s', [0, 0.252, -0.034], [0.145, 0.147, 0.156], c, 0.012], ['s', [0, 0.292, -0.002], [0.128, 0.108, 0.136], c, 0.012]];

// ---------- Gövde parçaları ----------
export const torsoP = (c, pants, w = 1) => [['s', [0, -0.035, -0.005], [0.142, 0.085, 0.108], pants, 0.03], ['c', [0, 0.04, 0], [0, 0.2, 0], 0.124 * w, 0.14 * w, c, 0.05], ['s', [0, 0.325, -0.005], [0.19 * w, 0.17, 0.134 * w], c, 0.055], ...B2(['s', [0.08, 0.372, 0.064], [0.1, 0.076, 0.064], c, 0.03], ['c', [0.05, 0.495, -0.025], [0.2, 0.43, -0.01], 0.052, 0.07, c, 0.05], ['s', [0.125, 0.28, -0.05], [0.074, 0.13, 0.08], c, 0.05]), ['c', [0, 0.46, -0.012], [0, 0.6, -0.005], 0.062, 0.058, I.skin, 0.02], ['o', ['t', [0, 0.045, 0], 0.145, 0.032, '#000000', 0.02]], ['o', ['t', [0, 0.475, 0], 0.14, 0.05, '#000000', 0.02]], ...B2(['o', ['s', [0.265, 0.43, 0], [0.12, 0.11, 0.125], '#000000', 0.02]])];
const quilt = [cut([0, 0.1, 0.135], [0, 0.24, 0.15], 0.008), ...B2(cut([0.055, 0.1, 0.128], [0.066, 0.24, 0.143], 0.007), cut([0.1, 0.1, 0.1], [0.12, 0.22, 0.112], 0.007))];
// Boyunluk: dik yaka, önde V açıklık, göğse ve sırta inen sivri örtü
export function cowl(k, c = [I.navy, I.navy2, I.navy3], s = 1) {
  if (Kit.shell === 'savasci') return; // geniş omuzda boyunluk pelerin gibi açılır, modelin kendi yakası kalır
  const near = (a) => { a = abs(a > PI ? a - TAU : a); return a; }, yR = (a) => 0.452 + 0.17 * Math.pow(sm(0, 1.75, a), 0.85) - 0.02 * sm(2.2, PI, a), rR = (a) => 0.128 + 0.045 * sin(min(a, PI / 2 + 0.15)) + 0.012 * sm(1.6, PI, a);
  const fold = (a, v) => 0.006 * sin(v * 9 + a * 1.7) * sm(0.1, 0.5, v), rimP = (a) => { const q = near(a), r = rR(q); return [sin(a) * r, yR(q), cos(a) * r * 0.98 - 0.008]; };
  // Alt örtü
  const hemY = (a) => { const q = near(a); return 0.468 - 0.02 * sin(q) - 0.075 * Math.pow(max(0, 1 - q / 0.95), 1.15) - 0.13 * Math.pow(max(0, 1 - (PI - q) / 1.0), 1.1); };
  k.sheet((u, v) => { const a = u * TAU, h = k.hit(a, hemY(a), 0.033 * s), t = rimP(a), m = [t[0] * 1.02, t[1] - 0.05 - 0.035 * sin(near(a)), t[2] * 1.02], q = v; const p = [0, 1, 2].map((i) => lerp(m[i], h[i], q) + (i === 1 ? 0.012 * sin(q * PI) : 0)), o = unit([p[0], 0.05, p[2]]); return add(p, o, 0.016 * sin(q * PI) + 0.0065 * sin(q * 7 + 1.2 * cos(a * 2)) * sin(q * PI)); }, { c: c[0], tc: c[1], r: [0, 0, 0, 0.055], lip: 0.0015, nu: 40, nv: 9, cl: true, t: 0.012, bc: c[2], sh: [0.72, 1.05] });
  // Dik yaka: içten dışa kıvrılır
  k.sheet((u, v) => { const a = u * TAU, R = rimP(a), q = near(a); if (v < 0.42) { const t = v / 0.42; return [lerp(sin(a) * 0.07, R[0], t), lerp(0.455 + 0.02 * sm(0.5, 2, q), R[1], Math.pow(t, 0.75)), lerp(cos(a) * 0.066 - 0.008, R[2], t)]; } const t = (v - 0.42) / 0.58, dy = 0.058 + 0.035 * sin(q), o = unit([sin(a), 0.1, cos(a)]); return add([R[0] * (1 - 0.04 * t), R[1] - dy * t, R[2] * (1 - 0.04 * t)], o, 0.02 * sin(t * PI * 0.85) + fold(a, t)); }, { c: c[0], tc: c[1], r: [0, 0, 0, 0.07], lip: 0.0015, nu: 40, nv: 11, cl: true, t: 0.011, bc: c[2], sh: [0.42, 1.12], kf: (u, v) => (v < 0.4 ? 0.65 : 1), no0: true });
}
export function gorget(k, c, g, m = 0.95) { k.sheet((u, v) => { const a = u * TAU, r = lerp(0.092, 0.13, Math.pow(v, 1.6)); return [sin(a) * r, 0.575 - v * 0.115 - 0.018 * max(0, cos(a)), cos(a) * r - 0.006]; }, { c, m, tc: g, tm: 1, r: [0, 0, 0.14, 0.12], nu: 26, nv: 6, cl: true, t: 0.01, lip: 0.004 }); k.sheet((u, v) => { const a = u * TAU, h = k.hit(a, 0.445 - 0.03 * max(0, cos(a)) - 0.02 * max(0, -cos(a)), 0.012); return [lerp(sin(a) * 0.125, h[0], v), lerp(0.478, h[1], v) + 0.016 * sin(v * PI), lerp(cos(a) * 0.125, h[2], v)]; }, { c, m, tc: g, tm: 1, r: [0, 0, 0, 0.14], nu: 26, nv: 5, cl: true, t: 0.01 }); }
// Çapraz kayışlar ve göğüsteki tunç yaka
export function straps(k, c = I.lea3, e = I.brz2, back = true) {
  const o = { c, wd: 0.036, up: 0.021, nu: 20, nv: 3, r: [0, 0, 0.16, 0.16], tc: I.tan, lip: 0.0025 };
  k.band([[0.98, 0.47], [0.52, 0.405], [0, 0.3], [-0.55, 0.205], [-1.25, 0.12]], o); k.band([[-0.98, 0.47], [-0.52, 0.405], [0, 0.3], [0.55, 0.205], [1.25, 0.12]], { ...o, up: 0.027 });
  if (back) { k.band([[PI - 0.95, 0.46], [PI, 0.28], [PI + 1.2, 0.13]], o); k.band([[PI + 0.95, 0.46], [PI, 0.28], [PI - 1.2, 0.13]], { ...o, up: 0.027 }); }
  const p = k.hit(0, 0.3, 0.034); k.blob(p, [0.021, 0.021, 0.009], { c: e, m: 1, e: 0.5, rot: [0, 0, PI / 4] }); k.stud(add(p, [0, 0, 0.007]), 0.009, '#c09a66');
  for (const s of [-1, 1]) { k.stud(k.hit(s * 0.72, 0.434, 0.03), 0.009, e); k.stud(k.hit(s * 0.86, 0.162, 0.032), 0.008, e); }
}
export const yoke = (k, c = I.brz, tc = I.brz2) => k.patch((u, v) => { const h = lerp(0.8, 0.03, Math.pow(v, 0.9)); return [(u - 0.5) * 2 * h, lerp(0.455, 0.315, v) + 0.014 * abs(u - 0.5) * 2 * (1 - v)]; }, { c, m: 0.72, tc, tm: 1, r: [0.07, 0.07, 0, 0], nu: 14, nv: 8, up: 0.0185, lip: 0.003 });
export function breast(k, c, tc, m = 0, tm = m, o = {}) { // iki göğüs plakası ve sırt plakası
  const lo = o.lo ?? 0.232, top = o.top ?? 0.46; k.sym((q) => { q.F = k.F; q.patch((u, v) => { const a = lerp(0.03, 1.5, u); return [a, lerp(top - 0.045 * sm(0.75, 1, u), lo + 0.055 * u * u + 0.012 * Math.exp(-u * 9), v)]; }, { c, m, tc, tm, r: [0.05, 0.05, 0.05, 0.075], nu: 14, nv: 10, up: o.up ?? 0.011, lip: 0.004 }); });
  k.patch((u, v) => { const a = lerp(PI - 1.55, PI + 1.55, u); return [a, lerp(0.455 - 0.04 * Math.pow(abs(u - 0.5) * 2, 6), 0.15 + 0.03 * Math.pow(abs(u - 0.5) * 2, 2), v)]; }, { c, m, tc, tm, r: [0.03, 0.03, 0.04, 0.05], nu: 22, nv: 10, up: o.up ?? 0.011, lip: 0.004, kf: (u) => 1 - 0.35 * Math.exp(-Math.pow((u - 0.5) * 34, 2)) });
}
export function lames(k, n, c, d, m, y0 = 0.245, y1 = 0.1, tc = c, a0 = 1.5) { const h = (y0 - y1) / n; for (let i = n - 1; i >= 0; i--) k.patch((u, v) => { const a = lerp(-a0, a0, u); return [a, y0 - i * h - v * (h + 0.014) + 0.03 * (a / a0) * (a / a0) * (1 - i / n), -0.004 * v + (n - i) * 0.0016]; }, { c: i % 2 ? d : c, m, tc, tm: m, r: [0, 0, 0, 0.2], nu: 18, nv: 4, up: 0.013, lip: 0.0025 }); }
// Kemer, toka ve keseler
export function belt(k, c = I.lea, g = I.brz2, o = {}) {
  const y = 0.045, L = 0.02; k.ring(y, 0.074, { c, up: L, r: [0, 0, 0.13, 0.13], tc: o.tc || I.lea3, lip: 0.003, nu: 36, nv: 4, t: 0.024 });
  if (o.second !== false) k.sheet((u, v) => { const a = lerp(0.25, 2.6, u), p = k.hit(a, 0.012, 0.022); return [p[0] * 1.05, 0.015 - 0.055 * sin(u * PI) - v * 0.03, p[2] * 1.05]; }, { c: I.lea2, tc: I.lea3, r: [0, 0, 0.2, 0.2], lip: 0.002, nu: 16, nv: 2, t: 0.008 });
  const p = k.hit(0, y, L + 0.008), q = o.big ? 1.2 : 1, fr = (r, z) => (t) => { const a = t * TAU, s = 0.42, x = Math.sign(sin(a)) * Math.pow(abs(sin(a)), s), w = Math.sign(cos(a)) * Math.pow(abs(cos(a)), s); return [p[0] + x * r * 1.12 * q, p[1] + w * r * q, p[2] + z - 0.35 * x * x * r * 0.3]; };
  k.blob(add(p, [0, 0, -0.002]), [0.04 * q, 0.035 * q, 0.009], { c: o.plate || I.lea2, m: o.pm || 0, e: 0.35 }); k.tube(fr(0.039, 0.004), () => 0.0088 * q, { c: g, m: 1, n: 24, k: 7, cl: true });
  if (o.gem) { k.blob(add(p, [0, 0, 0.01]), [0.019, 0.019, 0.012], { c: o.gem, m: 1.7, e: 1 }); } else { k.tube((t) => add(p, [sin(t * TAU) * 0.015, cos(t * TAU) * 0.015, 0.008]), () => 0.0052, { c: g, m: 1, n: 14, k: 6, cl: true }); k.stud(add(p, [0, 0, 0.009]), 0.0065, g); }
  for (const s of [-1, 1]) for (const a of [0.62, 0.82]) k.stud(k.hit(s * a, y, L + 0.002), 0.0068, g);
}
export function pouch(k, a, s = 1, c = I.lea, g = I.brz2, y = -0.02) { const p = k.hit(a, 0.03, 0.03), x = [p[0] * 1.09, y, p[2] * 1.09], T = turn([0, a, 0]), at = (v) => add(x, T(v)); k.blob(x, [0.038 * s, 0.047 * s, 0.026 * s], { c, e: 0.4, rot: [0, a, 0] }); k.blob(at([0, 0.024 * s, 0.005]), [0.0405 * s, 0.025 * s, 0.0275 * s], { c: I.lea3, e: 0.35, rot: [0, a, 0] }); k.stud(at([0, 0.004 * s, 0.034 * s]), 0.0075 * s, g); k.blob(at([0, -0.012 * s, 0.027 * s]), [0.006, 0.02 * s, 0.003], { c: I.tan, e: 0.4, rot: [0, a, 0] }); }
// Önlük ve deri kuyruklar bacakla birlikte savrulur (kemik ağırlığı)
const legW = (g, a = 0.75) => (u, v, p) => { const s = a * Math.pow(v, 0.75), l = sm(-0.07, 0.07, p[0]); return [0, s * l, s * (1 - l)]; };
export function tabard(k, c = I.tunic, tc = I.navy2, L = 0.25, back = true, o = {}) {
  const T = (a0, h, len) => k.sheet((u, v) => { const x = (u - 0.5) * 2, a = a0 + x * h, p = k.hit(a, 0.03, 0.01), l = len * (1 - (o.point ? 0.32 * Math.pow(abs(x), 1.1) : 0.2 * Math.pow(abs(x), 3))), f = 1 + 0.2 * v + 0.03 * sin(u * 11 + v) * v, z = 0.03 * v; return [p[0] * lerp(1, o.wide || 1.0, v), 0.03 - v * l, p[2] * f + Math.sign(p[2]) * z + 0.006 * cos(u * 13) * v]; }, { c, tc, m: 0, tm: o.tm || 0, r: [0.07, 0.07, 0, 0.07], lip: 0.002, nu: 12, nv: 9, t: 0.008, w: legW(0, 0.7), sh: [0.62, 1.08], o: [0, 0, 0] });
  T(0, 0.56, L); if (back) T(PI, 0.62, L * 1.08);
}
export function tails(k, c = I.lea, tc = I.tan, o = {}) {
  if (Kit.shell) o = { ...o, front: false, len: (o.len || 1) * 0.8 };
  const l = o.len || 1, tail = (q, a0, a1, L, R0, out, z) => q.sheet((u, v) => { const a = lerp(a0, a1, u) + (u - 0.45) * 0.16 * v, p = k.hit(lerp(a0, a1, u), 0.028, 0.012 + z), r = hypot(p[0], p[2]) + out * Math.pow(v, 1.15) + 0.009 * sin(u * 9 + z * 300) * v; return [sin(a) * r, 0.03 - v * L(u) * l, cos(a) * r * 0.96]; }, { c, tc, tm: o.tm || 0, r: R0, lip: 0.003, nu: 13, nv: 10, t: 0.011, w: legW(0, 0.8), sh: [0.6, 1.1], bc: I.lea2 });
  k.sym((q) => { q.F = k.F; tail(q, 1.2, 2.55, (u) => 0.3 + 0.075 * abs(sin(u * PI * 1.5)) - 0.05 * u, [0.03, 0.05, 0, 0.05], 0.075, 0); if (o.front !== false) tail(q, 0.5, 1.42, (u) => 0.25 + 0.17 * sm(0, 0.8, u) - 0.15 * sm(0.82, 1, u), [0.13, 0.04, 0, 0.045], 0.095, 0.014); });
}

// ---------- Kol ----------
const armP = (c, puff = 1) => [['s', [0.004, -0.012, 0], [0.068, 0.08, 0.07], c, 0.04], ['c', [0, 0, 0], [0, -0.245, 0], 0.06, 0.054 * puff, c, 0.04], ['s', [0.004, -0.2, 0.004], [0.062 * puff, 0.05, 0.062 * puff], c, 0.03], cut([0.07, -0.13, 0.02], [-0.02, -0.16, 0.065], 0.013, 0.03), cut([0.066, -0.175, -0.02], [-0.03, -0.2, -0.06], 0.013, 0.03), cut([0.06, -0.225, 0.04], [-0.05, -0.215, 0.045], 0.012, 0.03), cut([-0.06, -0.12, 0.0], [0.0, -0.15, -0.062], 0.012, 0.03), ['o', ['s', [0.03, 0.0, 0], [0.12, 0.1, 0.12], '#000000', 0.02]]];
// Omuzluk: kubbe, kabarık kenar ve altındaki plakalar. o: s ölçek, n plaka sayısı, c, c2, g kenar, m metal
export function pauldron(k, o = {}) {
  const { s = 1, n = 2, c = I.brz2, c2 = I.brz, g = I.gold, m = 0.95, low = null } = o, N = unit([0.74, 0.67, 0]), E1 = [0, 0, 1], E2 = [N[1], -N[0], 0], at = (f, q, R, C) => { const a = add(add([0, 0, 0], N, cos(q)), add([E1[0] * cos(f), 0, E1[2] * cos(f)], E2, sin(f)), sin(q)); return [C[0] + a[0] * R[0] * s, C[1] + a[1] * R[1] * s, C[2] + a[2] * R[2] * s]; }, W = () => [0.35, 0, 0], ctr = [0, -0.02, 0];
  for (let i = n; i >= 1; i--) k.sheet((u, v) => { const x = (u - 0.5) * 2, a = x * 1.62, r = (0.094 + 0.012 * v - i * 0.003) * s; return [0.012 + cos(a) * r * 1.04, (-0.02 - i * 0.038 - v * 0.056 - 0.012 * (1 - x * x) + 0.03 * x * x * x * x) * s, sin(a) * r * 1.06]; }, { c: i === n && low ? low : c2, m: i === n && low ? 0 : m * 0.9, tc: i === n && low ? I.tan : g, tm: low && i === n ? 0 : 1, r: [0.04, 0.04, 0, 0.2], lip: 0.004, nu: 16, nv: 4, t: 0.009, w: W, o: ctr });
  k.sheet((u, v) => { const f = u * TAU; return at(f, v * (1.36 + 0.2 * max(0, sin(f)) + 0.06 * cos(f * 2)), [0.106, 0.104, 0.116], [0.032, -0.012, 0]); }, { c, m, tc: g, tm: 1, r: [0, 0, 0, 0.12], lip: 0.008, nu: 26, nv: 9, cl: true, t: 0.012, w: W, o: ctr });
  // Kubbedeki kabarık yay
  k.sheet((u, v) => at(lerp(-0.5, PI + 0.5, u), 0.78 + v * 0.085, [0.1085, 0.1065, 0.1185], [0.032, -0.012, 0]), { c: g, m: 1, nu: 18, nv: 2, t: 0.006, w: W, o: ctr });
  for (const f of [0.35, PI / 2, PI - 0.35]) k.stud(at(f, 1.22, [0.112, 0.11, 0.122], [0.032, -0.012, 0]), 0.0085 * s, '#c09a66', 1, { w: W });
  if (o.x) o.x(k, (f, q, l = 1) => at(f, q, [0.106 * l, 0.104 * l, 0.116 * l], [0.032, -0.012, 0]), W);
}
export const fistP = (c, d = c) => [['s', [0.002, -0.24, 0], [0.036, 0.042, 0.048], c, 0.014], ...[-0.034, -0.011, 0.012, 0.034].flatMap((z) => [['c', [0.032, -0.25, z], [0.013, -0.294, z], 0.0148, 0.0142, d, 0.004], ['c', [0.013, -0.294, z], [-0.028, -0.284, z], 0.0142, 0.0125, d, 0.004]]), ['c', [-0.022, -0.232, 0.032], [-0.03, -0.268, 0.058], 0.0175, 0.014, d, 0.006]];
const foreP = (c) => [['c', [0, 0.015, 0], [0, -0.1, 0], 0.052, 0.05, c, 0.03], ['c', [0, -0.08, 0], [0, -0.21, 0], 0.046, 0.034, c, 0.03]];
// Kolluk: dirseğe doğru açılan ağız, kalın kenar, bilek kayışları
export function gauntlet(k, o = {}) {
  const { c = I.lea, g = I.brz, gm = 0.85, m = 0, plate = null, hand = I.lea2, y0 = -0.03 } = o, rad = (v) => lerp(0.076, 0.046, Math.pow(v, 0.7)) + 0.016 * Math.pow(1 - v, 5), P = (a, v, l = 0) => { const r = rad(v) + l, up = 0.032 * max(0, sin(a)) - 0.012 * max(0, -sin(a)); return [sin(a) * r, lerp(y0 + up, -0.205, v), cos(a) * r]; };
  k.sheet((u, v) => P(u * TAU, v), { c, m, tc: g, tm: gm, r: [0, 0, 0.17, 0.07], lip: 0.0055, nu: 22, nv: 10, cl: true, t: 0.011, bc: I.lea2, sh: [1.1, 0.8] });
  for (const v of [0.45, 0.76]) k.sheet((u, q) => P(u * TAU, v + (q - 0.5) * 0.085, 0.0065), { c: o.strap || I.lea2, tc: I.lea3, r: [0, 0, 0.2, 0.2], lip: 0.0015, nu: 20, nv: 2, cl: true, t: 0.006 });
  k.blob(P(0.5, 0.45, 0.012), [0.012, 0.011, 0.005], { c: I.brz2, m: 1, e: 0.35, rot: [0, 0.5, 0] }); k.blob(P(0.5, 0.76, 0.012), [0.01, 0.01, 0.005], { c: I.brz2, m: 1, e: 0.35, rot: [0, 0.5, 0] });
  if (plate) k.sheet((u, v) => P(lerp(0.35, 2.8, u), lerp(0.12, 0.92, v), 0.013), { c: plate[0], m: 0.95, tc: plate[1], tm: 1, r: [0.07, 0.07, 0.05, 0.05], lip: 0.0035, nu: 12, nv: 8, t: 0.009 });
  const h = plate ? { c: plate[0], m: 0.92 } : { c: I.lea3, m: 0 }; k.blob([0.037, -0.236, 0], [0.009, 0.026, 0.04], { ...h, e: 0.5, rot: [0, 0, 0.12] }); if (plate) for (const z of [-0.034, -0.011, 0.012, 0.034]) k.blob([0.043, -0.264, z], [0.009, 0.013, 0.0105], { ...h, e: 0.6, rot: [0, 0, -0.35] });
}

// ---------- Bacak ----------
const legP = (c) => [['c', [0, -0.025, 0], [0, -0.4, 0], 0.084, 0.058, c, 0.04], ['s', [0, -0.13, 0.02], [0.074, 0.16, 0.068], c, 0.04], ['s', [0, -0.12, -0.026], [0.07, 0.14, 0.064], c, 0.04], ['s', [0, -0.4, 0.01], [0.06, 0.06, 0.06], c, 0.03], cut([0.08, -0.29, 0.05], [-0.05, -0.32, 0.075], 0.014, 0.035), cut([0.075, -0.345, -0.03], [-0.05, -0.335, -0.06], 0.013, 0.035), cut([0.09, -0.05, 0.05], [-0.02, -0.1, 0.1], 0.014, 0.035), cut([-0.07, -0.22, 0.04], [0.04, -0.25, 0.085], 0.011, 0.03), ['o', ['t', [0, 0.02, 0], 0.1, 0.05, '#000000', 0.02]]];
const bootP = (c, sole = '#1d130c/l') => [['c', [0, 0.02, 0], [0, -0.12, -0.006], 0.058, 0.062, I.pants, 0.03], ['c', [0, -0.08, -0.006], [0, -0.37, 0], 0.064, 0.05, c, 0.02], ['s', [0, -0.15, -0.022], [0.06, 0.1, 0.056], c, 0.03], ['s', [0, -0.385, -0.008], [0.05, 0.055, 0.058], c, 0.03], ['c', [0, -0.4, 0], [0, -0.422, 0.115], 0.05, 0.044, c, 0.03], ['s', [0, -0.42, 0.125], [0.053, 0.042, 0.06], c, 0.02], ['s', [0, -0.452, 0.064], [0.055, 0.02, 0.128], sole, 0.004], ['s', [0, -0.448, -0.03], [0.049, 0.026, 0.05], sole, 0.004], cut([0.05, -0.335, 0.035], [-0.04, -0.35, 0.05], 0.013, 0.02), cut([0.055, -0.36, 0.02], [-0.05, -0.365, 0.045], 0.012, 0.02), cut([0.055, -0.3, -0.03], [-0.04, -0.315, -0.05], 0.013, 0.02), cut([-0.045, -0.41, 0.075], [0.045, -0.41, 0.075], 0.008, 0.014)];
export function kneepad(k, c = I.brz, g = I.brz2, m = 0.7) { k.sheet((u, v) => { const x = (u - 0.5) * 2, y = lerp(0.075, -0.075, v), r = 0.079 + 0.013 * cos((v - 0.45) * PI); const a = x * 1.15 * (1 - 0.32 * Math.pow(abs(v - 0.42) * 2, 2)); return [sin(a) * r, y + 0.012 * x * x * (v < 0.5 ? -1 : 1.2), cos(a) * r + 0.006]; }, { c, m, tc: g, tm: m && 1, r: [0.09, 0.09, 0.1, 0.1], lip: 0.004, nu: 12, nv: 10, t: 0.012 }); k.sheet((u, v) => { const a = u * TAU; return [sin(a) * 0.072, 0.012 - v * 0.022, cos(a) * 0.074]; }, { c: I.lea2, nu: 18, nv: 1, cl: true, t: 0.008 }); }
export function cuff(k, c = I.lea3, g = I.tan, m = 0, y = -0.062, h = 0.085) { k.sheet((u, v) => { const a = u * TAU, fr = max(0, cos(a)), r = 0.074 + 0.018 * Math.pow(1 - v, 1.6) + 0.004 * sin(v * PI); return [sin(a) * r, y + 0.022 * fr - v * (h + 0.018 * fr), cos(a) * r - 0.002]; }, { c, m, tc: g, tm: m, r: [0, 0, 0.12, 0.12], lip: 0.003, nu: 22, nv: 6, cl: true, t: 0.012, bc: I.lea2, sh: [1.1, 0.85] }); }
const ankle = (k, c = I.lea2) => { k.sheet((u, v) => { const a = u * TAU; return [sin(a) * 0.062, -0.352 - v * 0.024 + 0.012 * cos(a), cos(a) * 0.066 + 0.004]; }, { c, tc: I.lea3, r: [0, 0, 0.2, 0.2], lip: 0.0015, nu: 18, nv: 2, cl: true, t: 0.006 }); k.blob([0.062, -0.36, 0.018], [0.005, 0.012, 0.012], { c: I.brz2, m: 1, e: 0.35 }); };

// ---------- Kıyafetler ----------
const cape = (c, g) => (k) => { k.sheet((u, v) => { const x = (u - 0.5) * 2, w = lerp(0.17, 0.31, Math.pow(v, 0.8)); return [x * w, 0.035 - v * 0.9 + 0.02 * cos(u * PI * 6) * v, -0.012 - 0.03 * v - 0.05 * x * x * (1 - v) * -1 - (0.012 + 0.024 * v) * cos(u * PI * 9) - 0.03 * sin(v * PI)]; }, { c, tc: g, tm: 0.9, r: [0.03, 0.03, 0, 0.022], lip: 0.002, nu: 34, nv: 14, t: 0.01, sh: [0.7, 1.08], bc: c, o: [0, -0.3, 0.6] }); k.sym((q) => q.stud([0.15, 0.03, 0.04], 0.026, g)); };
// Yılbaşı etkinliğinin pelerini: lacivert kumaş, beyaz kürk yaka ve etek
const PEL = { kis: (k) => { k.sheet((u, v) => { const x = (u - 0.5) * 2, w = lerp(0.18, 0.33, Math.pow(v, 0.8)); return [x * w, 0.035 - v * 0.92 + 0.02 * cos(u * PI * 6) * v, -0.02 - 0.03 * v + 0.05 * x * x * (1 - v) - (0.012 + 0.024 * v) * cos(u * PI * 9) - 0.03 * sin(v * PI)]; }, { c: '#24508c/c', tc: '#f2f6fb/f', tm: 0, r: [0.07, 0.07, 0, 0.09], lip: 0.012, nu: 34, nv: 16, t: 0.014, sh: [0.75, 1.1], bc: '#16335c/c', o: [0, -0.3, 0.6] }); for (let i = -4; i <= 4; i++) k.blob([i * 0.048, 0.05 - abs(i) * 0.002, -0.015 + abs(i) * 0.012], [0.042, 0.04, 0.042], { c: '#f2f6fb/f' }); k.sym((q) => q.stud([0.13, 0.03, 0.06], 0.026, '#8fd0ff')); } };
export const OUTFIT = {
  none: {
    torso(k) { k.body([...torsoP(I.slate, I.pants), ...quilt], 0.0165); breast(k, I.dark, I.lea); yoke(k); straps(k); tabard(k); tails(k); belt(k); pouch(k, 1.12, 1.05); pouch(k, -1.05, 0.9); pouch(k, 2.3, 0.9); pouch(k, -2.25, 1); cowl(k); },
    arm(k, L) { k.body(armP(I.tunic), 0.0155); pauldron(k, { s: L ? 1.24 : 1.06, low: I.lea }); },
    fore(k) { k.body([...foreP(I.tunic), ...fistP(I.lea2, I.lea)], 0.0135); gauntlet(k); },
    leg(k, L) { k.body(legP(I.pants), 0.02); if (L) k.sheet((u, v) => { const a = u * TAU; return [sin(a) * 0.092, -0.2 - v * 0.028 + 0.03 * sin(a), cos(a) * 0.096]; }, { c: I.lea2, tc: I.lea3, r: [0, 0, 0.2, 0.2], lip: 0.0015, nu: 18, nv: 2, cl: true, t: 0.007 }); },
  },
};
export const BOOTS = {
  none(k) { k.body(bootP(I.lea), 0.0165); cuff(k); kneepad(k, I.lea3, I.tan, 0); k.blob([0, 0.0, 0.1], [0.02, 0.024, 0.008], { c: I.brz2, m: 0.9, e: 0.7 }); ankle(k); },
};
export const HELM = {};
// ---------- Plaka zırh takımı ----------
// c ana plaka, d ikinci plaka, g kenar, cl kumaş, ct kumaş kenarı, u iç giysi, gem taş, glow ışıyan damarlar
const thigh = (k, p) => { for (let i = 1; i >= 0; i--) k.sheet((u, v) => { const x = (u - 0.42) * 2, a = 0.25 + x * 1.35, r = 0.1 - 0.012 * i + 0.008 * v; return [sin(a) * r + 0.004, -0.07 - i * 0.1 - v * 0.125 - 0.02 * (1 - x * x), cos(a) * r + 0.004]; }, { c: i ? p.d : p.c, m: 0.95, tc: p.g, tm: 1, r: [0.06, 0.06, 0, 0.13], lip: 0.0035, nu: 12, nv: 6, t: 0.01 }); };
const tasset = (k, p) => k.sym((q) => { q.F = k.F; for (let i = 2; i >= 0; i--) q.sheet((u, v) => { const x = (u - 0.5) * 2, a = 0.98 + x * 0.52 * (1 - 0.06 * i), b = q.hit(a, 0.03, 0.02), f = 1 + 0.1 * (i + v), y = 0.03 - i * 0.062 - v * 0.08 - 0.014 * (1 - x * x) * (i === 2 ? 1.8 : 1); return [b[0] * f, y, b[2] * f + 0.012 * (i + v)]; }, { c: i % 2 ? p.d : p.c, m: 0.95, tc: p.g, tm: 1, r: [0.06, 0.06, 0, 0.16], lip: 0.003, nu: 10, nv: 4, t: 0.01, w: (u, v, z) => [0, 0.2 * (i + v), 0] }); });
const plateTorso = (k, p) => {
  k.body(torsoP(p.u, I.pants, 1.02), 0.0185); lames(k, 3, p.c, p.d, 0.95, 0.24, 0.085, p.d); breast(k, p.c, p.g, 0.95, 1, { up: 0.02, lo: 0.215 });
  k.patch((u, v) => { const w = 0.05 * (1 - v) + 0.012; return [(u - 0.5) * 2 * w * 3, lerp(0.44, 0.235, v), 0.004 * cos((u - 0.5) * PI)]; }, { c: p.d, m: 0.95, tc: p.g, tm: 1, r: [0.14, 0.14, 0, 0], nu: 8, nv: 6, up: 0.026, lip: 0.002 }); // orta omurga
  for (const s of [-1, 1]) { k.band([[s * 0.32, 0.43], [s * 0.72, 0.395], [s * 1.12, 0.33]], { c: p.g, m: 1, wd: 0.01, up: 0.027, nu: 10, nv: 2 }); for (const [a, y] of [[1.25, 0.41], [1.32, 0.31], [0.2, 0.25]]) k.stud(k.hit(s * a, y, 0.024), 0.0095, p.g); }
  if (p.gem) { const c = k.hit(0, 0.372, 0.034); k.blob(c, [0.028, 0.038, 0.014], { c: p.gem, m: 1.8, e: 1 }); k.tube((t) => add(c, [sin(t * TAU) * 0.034, cos(t * TAU) * 0.045, -0.002]), () => 0.007, { c: p.g, m: 1, n: 20, k: 6, cl: true }); }
  if (p.glow) for (const s of [-1, 1]) for (const L of [[[0.12, 0.4], [0.5, 0.43], [0.95, 0.4]], [[0.12, 0.34], [0.42, 0.295], [0.85, 0.275]], [[0.42, 0.295], [0.55, 0.24], [0.5, 0.215]]]) k.band(L.map(([a, y]) => [a * s, y]), { c: p.glow, m: 1.8, wd: (u) => 0.011 * (1 - 0.7 * u), up: 0.027, nu: 10, nv: 1 });
  tabard(k, p.cl, p.ct, 0.31, true, { point: true, tm: p.cm ?? 0.9 }); tails(k, p.tail || I.lea2, p.ct, { len: 0.82, tm: p.cm ?? 0.9, front: false }); tasset(k, p); belt(k, p.belt || I.lea, p.g, { big: true, gem: p.bgem, second: false, plate: p.c, pm: 0.95 });
};
const plateArm = (p, o = {}) => (k, L) => { k.body(armP(p.u), 0.0165); k.sheet((u, v) => { const a = u * TAU, r = 0.07 + 0.006 * sin(v * PI); return [sin(a) * r, -0.13 - v * 0.075, cos(a) * r]; }, { c: p.d, m: 0.95, tc: p.g, tm: 1, r: [0, 0, 0.12, 0.12], lip: 0.003, nu: 18, nv: 4, cl: true, t: 0.008 }); pauldron(k, { s: (L ? 1.3 : 1.16) * (o.s || 1), n: 3, c: p.c, c2: p.d, g: p.g, x: o.x && ((q, at, W) => o.x(q, at, W, L)) }); };
const plateFore = (p, x) => (k, L) => { k.body([...foreP(p.u), ...fistP(I.lea2)], 0.0142); k.blob([0.02, 0.012, -0.02], [0.052, 0.05, 0.05], { c: p.d, m: 0.95, e: 0.9 }); gauntlet(k, { c: p.c, m: 0.95, g: p.g, gm: 1, plate: [p.d, p.g], strap: p.cl }); x?.(k, L); };
const plateLeg = (p) => (k) => { k.body(legP(p.leg || I.pants), 0.021); thigh(k, p); };
const spike = (k, a, b, r, c, m = 1, o = {}) => k.tube([a, [lerp(a[0], b[0], 0.5) + (o.bx || 0), lerp(a[1], b[1], 0.5) + (o.by || 0), lerp(a[2], b[2], 0.5) + (o.bz || 0)], b], (u) => r * Math.pow(1 - u, 0.8) + 0.001, { c, c2: o.c2 || c, m, n: 7, k: o.k || 6, cap: false, w: o.w, sh: [0.7, 1.15], ridge: o.ridge || 0 });
const crystal = (k, a, b, r, c, w) => { const d = unit(V3.sub(b, a)); k.tube([a, add(a, V3.sub(b, a), 0.7), b], (u) => (u < 0.72 ? r * (0.8 + 0.2 * u) : r * max(0.02, (1 - u) / 0.28)), { c, c2: '#eafff4', m: 1.75, n: 6, k: 5, cap: false, w }); return d; };
const fur = (k, L, cs, len, w, o = {}) => L.forEach(([p, n, d], i) => { const t = unit(d); k.lock([add(p, n, -0.01), add(add(p, n, 0.02), t, len * 0.4), add(add(p, n, 0.018), t, len * 0.75), add(add(p, n, 0.008), t, len * (0.9 + (i % 3) * 0.1))], w, { up: n, c: cs[i % cs.length], c2: cs[(i + 1) % cs.length], t: 0.5, n: 4, root: 0.6, tip: 1.15, w: o.w }); });
const FUR = ['#6f665a/f', '#8d8272/f', '#a89c88/f'];
const IRON = { c: '#606d80', d: '#8490a2', g: '#97703c', u: '#5d6773/z', cl: '#1f4a78/c', ct: '#a88154', leg: '#2c3442/c', belt: I.lea };
const PLAIN = { c: '#6e757d', d: '#8a9199', g: '#5b4a38', u: '#565d66/z', cl: '#5b4c3a/c', ct: '#7d6a4d', cm: 0, leg: '#38332d/c', belt: I.lea, tail: I.lea2, b: '#4a3524/l' };
const KNIGHT = { c: '#8f9aac', d: '#b3bdcc', g: '#b98a3c', u: '#6b7685/z', cl: '#4a2f82/c', ct: '#b98a3c', gem: '#8a4fe0', bgem: '#8a4fe0', leg: '#2c3350/c', belt: '#3a2a5c/l', tail: '#33245a/l' };
const JADE = { c: '#a3b5ab', d: '#cbd6ce', g: '#b9903c', u: '#1d4a42/k', cl: '#1d6a4c/c', ct: '#b9903c', gem: '#4dffa8', bgem: '#4dffa8', glow: '#4dffa8', leg: '#1d4a42/k', belt: '#1f4a3a/l', tail: '#184a3a/l' };
const EMBER = { c: '#2b2427', d: '#443a3f', g: '#a8602a', u: '#1c1618/k', cl: '#5e1710/c', ct: '#c86a2a', gem: '#ffa030', bgem: '#ff7a20', glow: '#ff6a1a', leg: '#1c1618/k', belt: '#4a1a12/l', tail: '#2a1a18/l' };
Object.assign(OUTFIT, {
  deri_zirh: {
    torso(k) { k.body([...torsoP('#4d4335/c', I.pants), ...quilt], 0.0185); lames(k, 3, I.lea, I.lea2, 0, 0.24, 0.09, I.lea3); breast(k, '#6b4526/l', I.lea3, 0, 0, { up: 0.017, lo: 0.225 }); k.sym((q) => { q.F = k.F; for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) q.stud(q.hit(0.28 + x * 0.3, 0.27 + y * 0.055 + x * 0.008, 0.019), 0.0085, I.steel2); }); straps(k, I.lea2, I.steel2); tabard(k, '#6a5a3c/c', I.tan); tails(k, '#6b4526/l', I.steel); belt(k, I.lea2, I.steel2, { big: true }); pouch(k, 1.12, 1.1); pouch(k, -1.05, 1); pouch(k, 2.3, 1); pouch(k, -2.25, 1); cowl(k); },
    arm(k, L) { k.body(armP('#7a6b4d/c'), 0.0165); pauldron(k, { s: L ? 1.24 : 1.12, n: 3, c: '#6b4526/l', c2: I.lea, g: I.steel, m: 0, low: I.lea2, x: (q, at, W) => { for (let i = 0; i < 7; i++) q.stud(at(-0.3 + i * 0.62, 1.0, 1.03), 0.0095, I.steel2, 1, { w: W }); } }); },
    fore(k) { k.body([...foreP('#7a6b4d/c'), ...fistP(I.lea2, I.lea)], 0.0142); gauntlet(k, { c: '#6b4526/l', g: I.steel, plate: null }); },
    leg(k) { k.body(legP('#3f3529/c'), 0.021); thigh(k, { c: I.lea, d: '#6b4526/l', g: I.lea3 }); },
  },
  avci_zirhi: {
    torso(k) { const G = '#33502c/c'; k.body([...torsoP(G, I.pants), ...quilt], 0.0185); breast(k, '#4a3c26/l', '#7a6a3c/l'); lames(k, 3, '#4a3c26/l', '#3a2f1e/l', 0, 0.24, 0.09, '#7a6a3c/l'); straps(k, I.lea, I.brz2); tabard(k, G, '#7a8a4a/c', 0.27, true, { point: true }); tails(k, '#4a3c26/l', '#8a7a4a/l'); belt(k, I.lea2, I.brz2, { big: true }); pouch(k, 1.12, 1.1); pouch(k, -1.05, 1); pouch(k, 2.3, 1); cowl(k, ['#2c4a26/c', '#56733a/c', '#1a2c16/c'], 1.1);
      const S = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 26; i++) { const a = (i + r * 0.5) / 26 * TAU, q = abs(a > PI ? a - TAU : a), p = k.hit(a, 0.452 - r * 0.018 - 0.05 * Math.pow(max(0, 1 - q / 0.9), 1.2) - 0.07 * Math.pow(max(0, 1 - (PI - q)), 1.2), 0.03 - r * 0.006); S.push([p, unit([p[0], 0.05, p[2]]), [p[0] * 0.5, -0.2, p[2] * 0.5]]); } fur(k, S, FUR, 0.085, 0.026);
      const T = turn([0.12, 0, 0.42]), q = (x, y, z) => add([-0.02, 0.24, -0.2], T([x, y, z])); k.tube([q(0, -0.2, 0), q(0, 0.02, 0), q(0, 0.2, 0)], [0.044, 0.05, 0.056], { c: I.lea, n: 6, k: 10, sh: [0.8, 1.05] }); for (const y of [-0.12, 0.05, 0.19]) k.tube((t) => q(sin(t * TAU) * 0.055, y, cos(t * TAU) * 0.055), () => 0.008, { c: I.brz2, m: 1, cl: true, n: 14, k: 5 }); for (let i = 0; i < 6; i++) { const x = cos(i * 1.05) * 0.028, z = sin(i * 1.05) * 0.028, y = 0.27 + (i % 3) * 0.02; k.tube([q(x, 0.18, z), q(x * 1.2, y + 0.04, z * 1.2)], () => 0.0045, { c: '#a88a5c/b', n: 2, k: 5 }); for (const r of [0, 1.57]) k.blob(q(x * 1.2, y + 0.02, z * 1.2), [0.0165, 0.034, 0.0025], { c: i % 2 ? '#d8cbb0/f' : '#a3402e/f', e: 0.6, n: 8, k: 5, rot: [0.12, r + i, 0.42] }); } },
    arm(k, L) { k.body(armP('#33502c/c'), 0.0165); pauldron(k, { s: L ? 1.2 : 1.05, n: 2, c: '#4a3c26/l', c2: '#5a4a2e/l', g: '#8a7a4a/l', m: 0, low: I.lea2, x: (q, at, W) => { const S = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + r * 0.35, p = at(a, 0.35 + r * 0.32, 0.98), o = at(a, 0.35 + r * 0.32, 1.4); S.push([p, unit(V3.sub(o, p)), V3.sub(at(a, 1.3 + r * 0.2), p)]); } fur(q, S, FUR, 0.085, 0.028, { w: W }); } }); },
    fore(k) { k.body([...foreP('#33502c/c'), ...fistP(I.lea2, I.lea)], 0.0142); gauntlet(k, { c: '#4a3c26/l', g: '#8a7a4a/l', gm: 0 }); const S = []; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; S.push([[sin(a) * 0.076, -0.03 + 0.03 * max(0, sin(a)), cos(a) * 0.076], [sin(a), 0, cos(a)], [sin(a) * 0.2, -1, cos(a) * 0.2]]); } fur(k, S, FUR, 0.06, 0.022); },
    leg(k) { k.body(legP('#3d3423/c'), 0.021); thigh(k, { c: '#4a3c26/l', d: '#5a4a2e/l', g: '#8a7a4a/l' }); },
  },
  zincir_zirh: { torso(k) { plateTorso(k, PLAIN); straps(k, I.lea2, I.steel2); }, arm: plateArm(PLAIN, { s: 0.94 }), fore(k) { k.body([...foreP(PLAIN.u), ...fistP(I.lea2, I.lea)], 0.0142); gauntlet(k, { c: '#6b4526/l', g: I.steel, plate: null }); }, leg: plateLeg(PLAIN) },
  demir_zirh: { torso(k) { plateTorso(k, IRON); cowl(k); }, arm: plateArm(IRON), fore: plateFore(IRON), leg: plateLeg(IRON) },
  sovalye_zirhi: {
    torso(k) { plateTorso(k, KNIGHT); gorget(k, KNIGHT.d, KNIGHT.g); }, cape: cape('#46297e/c', '#b98a3c'),
    arm: plateArm(KNIGHT, { s: 1.06, x: (q, at, W, L) => { const S = L ? 1 : 0.8; for (let i = 0; i < 4; i++) { const f = 0.35 + i * 0.3; q.sheet((u, v) => { const p = at(PI + 0.2, 0.9 - i * 0.16, 1.0 + u * (0.75 - i * 0.12) * S), w = 0.024 * (1 - u * 0.85); return [p[0], p[1] + (0.02 + 0.05 * u * u) * S, p[2] * 0.4 - 0.035 + i * 0.022 + (v - 0.5) * w * 2]; }, { c: KNIGHT.d, m: 1, tc: KNIGHT.g, tm: 1, r: [0, 0, 0.18, 0.18], nu: 7, nv: 3, t: 0.007, w: W, o: [0, -0.3, 0] }); } q.blob(at(PI / 2, 0.62, 1.05), [0.018, 0.024, 0.018], { c: KNIGHT.gem, m: 1.8, e: 1, w: W }); } }), fore: plateFore(KNIGHT), leg: plateLeg(KNIGHT),
  },
  kristal_zirh: {
    torso(k) { plateTorso(k, JADE); gorget(k, JADE.d, JADE.g); }, cape: cape('#17684a/c', '#b9903c'),
    arm: plateArm(JADE, { s: 1.04, x: (q, at, W, L) => { const n = L ? 5 : 3; for (let i = 0; i < n; i++) { const f = [0.9, 2.2, 1.55, 0.2, 2.9][i], h = [0.55, 0.45, 0.25, 0.6, 0.6][i], b = [0.17, 0.13, 0.22, 0.1, 0.1][i] * (L ? 1 : 0.8), p = at(f, h, 0.95), o = at(f, h, 1.4), d = unit(V3.sub(o, p)); crystal(q, p, add(add(p, d, b), [0.02, b * 0.35, 0]), 0.022 - i * 0.002, i % 2 ? '#8dffcb' : '#3fe89a', W); } } }), fore: plateFore(JADE, (k) => crystal(k, [0.05, -0.09, 0], [0.12, 0.0, -0.01], 0.014, '#4dffa8')), leg: plateLeg(JADE),
  },
  kor_zirhi: {
    torso(k) { plateTorso(k, EMBER); gorget(k, EMBER.d, EMBER.g); }, cape: cape('#6a150d/c', '#e0661f'),
    arm: plateArm(EMBER, { s: 1.06, x: (q, at, W, L) => { const H = (f, h, l, r, up) => { const p = at(f, h, 0.95), d = unit(V3.sub(at(f, h, 1.4), p)); spike(q, p, add(add(p, d, l), [0, up, 0]), r, '#8a7658/b', 0, { c2: '#efe3c4/b', by: -up * 0.25, w: W, k: 7, ridge: 0.05 }); }; H(PI / 2, 0.35, 0.13 * (L ? 1.2 : 1), 0.034, 0.12); H(0.6, 0.75, 0.1, 0.025, 0.05); H(2.5, 0.75, 0.1, 0.025, 0.05); q.sheet((u, v) => at(lerp(-0.4, PI + 0.4, u), 1.12 + v * 0.05 + 0.03 * sin(u * 40), 1.03), { c: '#ff6a1a', m: 1.85, nu: 24, nv: 1, t: 0.004, w: W, o: [0, 0, 0] }); } }),
    fore: plateFore(EMBER, (k) => { spike(k, [0.052, -0.07, -0.01], [0.13, 0.03, -0.03], 0.02, '#8a7658/b', 0, { c2: '#efe3c4/b' }); k.sheet((u, v) => { const a = 0.9 + v * 0.12 + 0.12 * sin(u * 9); return [sin(a) * (0.082 - u * 0.02), -0.05 - u * 0.12, cos(a) * (0.082 - u * 0.02)]; }, { c: '#ff6a1a', m: 1.85, nu: 10, nv: 1, t: 0.004 }); }), leg: plateLeg(EMBER),
  },
});
const plateBoot = (p, x) => (k) => {
  k.body(bootP(p.b || I.lea2), 0.0185); k.sheet((u, v) => { const a = lerp(-2.2, 2.2, u), y = lerp(-0.075, -0.35, v), r = lerp(0.079, 0.059, v) + 0.012 * sin(v * PI) * max(0, cos(a)); return [sin(a) * r, y + 0.02 * max(0, cos(a)) * (1 - v), cos(a) * r + 0.004 + 0.006 * Math.exp(-a * a * 20)]; }, { c: p.c, m: 0.95, tc: p.g, tm: 1, r: [0.04, 0.04, 0.07, 0.07], lip: 0.004, nu: 20, nv: 9, t: 0.01 });
  kneepad(k, p.d, p.g, 0.95); k.blob([0, 0.005, 0.104], [0.018, 0.03, 0.01], { c: p.gem || p.g, m: p.gem ? 1.8 : 1, e: 1 });
  if (!Kit.shell) for (let i = 0; i < 4; i++) k.sheet((u, v) => { const a = lerp(-1.45, 1.45, u), z = 0.02 + i * 0.037 + v * 0.05, r = 0.06 - i * 0.002; return [sin(a) * r, -0.44 + cos(a) * (0.062 - i * 0.009 - v * 0.004), z]; }, { c: i % 2 ? p.d : p.c, m: 0.95, tc: p.g, tm: 1, r: [0, 0, 0, 0.2], lip: 0.002, nu: 10, nv: 2, t: 0.008, o: [0, -0.46, 0.05 + i * 0.037] }); x?.(k);
};
Object.assign(BOOTS, {
  yol_botu(k) { k.body(bootP('#6b4526/l'), 0.0185); cuff(k, I.lea, I.lea3); cuff(k, '#6b4526/l', I.tan, 0, -0.14, 0.05); kneepad(k, I.lea2, I.steel, 0); for (const x of [-0.03, 0.03]) k.stud([x, 0.0, 0.094], 0.008, I.steel2); ankle(k); k.sheet((u, v) => { const a = u * TAU; return [sin(a) * 0.066, -0.25 - v * 0.022, cos(a) * 0.068 - 0.004]; }, { c: I.lea2, tc: I.lea3, r: [0, 0, 0.2, 0.2], lip: 0.0015, nu: 18, nv: 2, cl: true, t: 0.006 }); k.blob([0.066, -0.26, 0.018], [0.005, 0.013, 0.013], { c: I.steel2, m: 1, e: 0.35 }); },
  avci_botu(k) { k.body(bootP('#4a3c26/l'), 0.0185); const S = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 14; i++) { const a = (i + r * 0.5) / 14 * TAU; S.push([[sin(a) * 0.074, -0.06 - r * 0.025, cos(a) * 0.074], [sin(a), 0.2, cos(a)], [sin(a) * 0.35, -1, cos(a) * 0.35]]); } fur(k, S, FUR, 0.085, 0.028); kneepad(k, '#5a4a2e/l', '#8a7a4a/l', 0); for (const y of [-0.2, -0.26, -0.32]) k.tube((t) => [sin(t * TAU) * 0.064, y + 0.012 * sin(t * TAU * 2), cos(t * TAU) * 0.064 - 0.002], () => 0.0075, { c: I.tan, n: 16, k: 5, cl: true }); ankle(k); },
  iz_botu(k) { k.body(bootP('#22526e/l'), 0.0185); cuff(k, '#2f6d8e/l', '#c4d0dc', 0.9); kneepad(k, '#8fa5b8', '#dbe6f0', 0.95); k.blob([0, 0.005, 0.102], [0.014, 0.022, 0.009], { c: '#7fd0ff', m: 1.8, e: 1 }); ankle(k, '#163848/l'); for (let i = 0; i < 3; i++) k.sheet((u, v) => { const w = 0.026 * (1 - u * 0.9); return [0.055 + u * (0.07 - i * 0.012), -0.27 - i * 0.03 + u * (0.11 - i * 0.02) + (v - 0.5) * w, -0.02 - u * (0.12 - i * 0.015)]; }, { c: '#bfe6ff', m: 1.55, nu: 6, nv: 1, t: 0.005, o: [0, -0.3, 0] }); },
  demir_cizme: plateBoot(PLAIN), sovalye_botu: plateBoot({ ...KNIGHT, b: '#2c3350/l' }), ejder_botu: plateBoot({ c: '#8f6420', d: '#b88a34', g: '#e0b860', gem: '#8fe0ff', b: '#3a2a1c/k' }, (k) => { for (let i = 0; i < 4; i++) spike(k, [0.055, -0.16 - i * 0.035, -0.03], [0.12 - i * 0.008, -0.02 - i * 0.05, -0.19 + i * 0.012], 0.02, '#c9b48a/b', 0, { c2: '#fff1cc/b' }); }),
});
// ---------- Başlıklar ----------
const HC = [0, 0.255, -0.026], brow = (a) => { const q = abs(a > PI ? a - TAU : a); return lerp(-0.02, -0.62, sm(0.75, 1.75, q)); };
const dome = (k, c, m, g, o = {}) => { const R = o.R || [0.166, 0.172, 0.186], lo = o.lo || brow, P = (a, e, l = 1) => [HC[0] + sin(a) * cos(e) * R[0] * l, HC[1] + sin(e) * R[1] * l, HC[2] + cos(a) * cos(e) * R[2] * l]; k.sheet((u, v) => { const a = u * TAU; return P(a, lerp(PI / 2, lo(a), Math.pow(v, 0.9))); }, { c, m, tc: g, tm: o.tm ?? 1, r: [0, 0, 0, 0.13], lip: 0.007, nu: 30, nv: 11, cl: true, t: 0.012, o: HC, ao: false, bc: '#201812/l' }); return P; };
const ridge = (k, P, a, w, c, m, g, e0 = 0.05) => k.sheet((u, v) => { const t = u * 2 - 1, e = t < 0 ? lerp(PI / 2, e0, -t) : lerp(PI / 2, -0.4, t), b = t < 0 ? a : a + PI, p = P(b, e, 1.035 + 0.02 * cos((v - 0.5) * PI)); return [p[0] + cos(a) * (v - 0.5) * w, p[1], p[2] - sin(a) * (v - 0.5) * w]; }, { c, m, tc: g, tm: 1, r: [0, 0, 0.2, 0.2], lip: 0.002, nu: 18, nv: 3, t: 0.01, o: HC, ao: false });
const cheek = (k, c, m, g, y1 = 0.075, a0 = 0.72) => k.sym((q) => { q.F = k.F; q.sheet((u, v) => { const a = lerp(a0 + 0.12 * v, 1.72, u), y = lerp(0.262, y1 + 0.05 * u, v), p = q.hit(a, y, 0.02, 0.5, 0, -0.01); return [max(p[0], 0.118 - 0.03 * v), y, p[2]]; }, { c, m, tc: g, tm: 1, r: [0.1, 0.1, 0, 0.12], lip: 0.0035, nu: 8, nv: 8, t: 0.01, ao: false }); });
Object.assign(HELM, {
  deri_baslik(k) { const P = dome(k, I.lea, 0, I.lea2, { tm: 0 }); ridge(k, P, 0, 0.036, I.lea3, 0, I.tan); ridge(k, P, PI / 2, 0.032, I.lea3, 0, I.tan); cheek(k, I.lea, 0, I.lea3, 0.07, 0.85); k.stud([0, 0.435, -0.026], 0.022, I.brz2); for (let i = 0; i < 9; i++) k.stud(P(-1.4 + i * 0.35, 0.03, 1.05), 0.0095, I.brz2); },
  zincir_baslik(k) { const P = dome(k, PLAIN.c, 0.95, PLAIN.d); ridge(k, P, 0, 0.02, PLAIN.d, 0.95, PLAIN.d); cheek(k, PLAIN.u, 0.6, PLAIN.g, 0.05, 0.9); for (let i = 0; i < 14; i++) k.stud(P(i / 14 * TAU + 0.2, brow((i / 14 * TAU + 0.2) % TAU) + 0.08, 1.05), 0.0075, PLAIN.d); },
  demir_migfer(k) { const P = dome(k, IRON.c, 0.95, IRON.g); ridge(k, P, 0, 0.03, IRON.d, 0.95, IRON.g); cheek(k, IRON.c, 0.95, IRON.g, 0.045); k.sheet((u, v) => { const w = 0.02 + 0.012 * sm(0.5, 1, v); return [(u - 0.5) * 2 * w, 0.27 - v * 0.135, 0.17 + 0.018 * sin(v * 2.4) - abs(u - 0.5) * 0.02]; }, { c: IRON.d, m: 0.95, tc: IRON.g, tm: 1, r: [0.2, 0.2, 0, 0.1], lip: 0.002, nu: 4, nv: 7, t: 0.01, ao: false, o: [0, 0.2, 0] }); for (let i = 0; i < 12; i++) k.stud(P(i / 12 * TAU + 0.26, brow((i / 12 * TAU + 0.26) % TAU) + 0.09, 1.05), 0.0085, '#c9a067'); },
  goblin_migferi(k) { const P = dome(k, '#40594a', 0.8, I.brz); ridge(k, P, 0, 0.04, I.brz, 0.95, I.brz2); cheek(k, '#40594a', 0.8, I.brz, 0.06, 0.8); k.sym((q) => { q.tube([[0.13, 0.31, -0.02], [0.24, 0.32, -0.02], [0.315, 0.4, 0.01], [0.3, 0.56, 0.05]], [0.05, 0.043, 0.03, 0.002], { c: '#8f7f5c/b', c2: '#f0e6c8/b', n: 14, k: 9, ridge: 0.045, cap: false }); q.tube((t) => { const a = t * TAU; return [0.165, 0.315 + sin(a) * 0.05, -0.02 + cos(a) * 0.05]; }, () => 0.011, { c: I.brz2, m: 1, cl: true, n: 16, k: 6 }); }); for (let i = 0; i < 9; i++) spike(k, P(-1.4 + i * 0.35, 0.06, 1.0), P(-1.4 + i * 0.35, 0.12, 1.22), 0.012, I.brz2); },
  kemik_tac(k) { const p = KNIGHT, P = dome(k, p.c, 0.95, p.g); k.sheet((u, v) => { const a = lerp(-1.75, 1.75, u), y = lerp(0.275, 0.045 + 0.05 * Math.pow(abs(a) / 1.75, 2), v), e = Math.exp(-a * a * 8), r = 0.158 + 0.02 * sin(v * PI) + 0.022 * e; return [sin(a) * r * 0.98, y, cos(a) * r * 1.02 + 0.012]; }, { c: p.d, m: 0.95, tc: p.g, tm: 1, r: [0.03, 0.03, 0.08, 0.08], lip: 0.004, nu: 26, nv: 12, t: 0.01, ao: false }); k.sym((q) => { q.sheet((u, v) => { const a = 0.13 + u * 0.66, r = 0.186 - 0.012 * u; return [sin(a) * r, 0.2 + 0.012 * u + (0.5 - v) * 0.02 * sin(PI * min(1, 0.15 + u)), cos(a) * r + 0.014]; }, { c: '#07070b/k', nu: 8, nv: 1, t: 0.003, bk: false, ao: false }); for (let i = 0; i < 4; i++) q.sheet((u, v) => { const a = 0.24 + i * 0.13 + v * 0.05, r = 0.186 - i * 0.004; return [sin(a) * r, 0.145 - u * 0.06, cos(a) * r + 0.013]; }, { c: '#0a0a0f/k', nu: 4, nv: 1, t: 0.003, bk: false, ao: false }); }); ridge(k, P, 0, 0.03, p.g, 1, p.g); for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const e = PI / 2 + 0.55 - i * 0.02, t = i / 8, b = [(r - 1) * 0.012, 0.44 - t * t * 0.12, 0.09 - t * 0.29]; k.lock([b, add(b, [0, 0.09 - t * 0.02, -0.03]), add(b, [(r - 1) * 0.02, 0.13 - t * 0.08, -0.1]), add(b, [(r - 1) * 0.03, 0.07 - t * 0.16, -0.2 - t * 0.04])], 0.028, { up: [1, 0, 0.1], c: '#3a1c72/f', c2: i % 2 ? '#8a5ad6/f' : '#6a3cb4/f', t: 0.6, n: 7 }); } },
  ejder_migferi(k) { const c = '#8f6420', d = '#b88a34', g = '#e0b860', P = dome(k, c, 1, g); ridge(k, P, 0, 0.044, d, 1, g); cheek(k, c, 1, g, 0.04, 0.68); k.sheet((u, v) => { const x = (u - 0.5) * 2; return [x * lerp(0.075, 0.012, v), 0.31 - v * 0.115, 0.158 + 0.035 * sin(v * 2.2) - 0.045 * x * x * (1 - v)]; }, { c: d, m: 1, tc: g, tm: 1, r: [0.12, 0.12, 0, 0.1], lip: 0.003, nu: 8, nv: 7, t: 0.01, ao: false, o: [0, 0.25, 0] }); k.blob([0, 0.312, 0.176], [0.017, 0.027, 0.012], { c: '#ff4a2a', m: 1.9, e: 1 }); k.sym((q) => { q.tube([[0.1, 0.37, -0.04], [0.19, 0.43, -0.12], [0.255, 0.55, -0.22], [0.225, 0.72, -0.3]], [0.046, 0.04, 0.026, 0.002], { c: '#8f7a50/b', c2: '#fff3d4/b', n: 16, k: 9, ridge: 0.05, cap: false }); for (let i = 0; i < 4; i++) q.sheet((u, v) => { const w = 0.045 * (1 - u * 0.92); return [0.155 + u * (0.13 - i * 0.02), 0.29 - i * 0.045 + u * (0.07 - i * 0.028) + (v - 0.5) * w, -0.02 - u * (0.14 - i * 0.012)]; }, { c: i % 2 ? d : c, m: 1, tc: g, tm: 1, r: [0, 0, 0.2, 0.2], lip: 0.002, nu: 6, nv: 2, t: 0.006, o: [0, 0.25, 0], ao: false }); q.stud([0.166, 0.215, 0.04], 0.014, '#ff4a2a', 1.8); }); for (let i = 0; i < 6; i++) spike(k, P(PI, 1.35 - i * 0.3, 0.98), add(P(PI, 1.35 - i * 0.3, 1.34), [0, 0.02, -0.03]), 0.022, d, 1, { c2: g }); },
});
const HS = 0.81;
export function part(n, eq, L) {
  const c = OUTFIT[eq.chest] ? eq.chest : 'none', b = BOOTS[eq.boots] ? eq.boots : 'none', h = HELM[eq.head] ? eq.head : 'none', O = OUTFIT[c], side = (key, f) => { const q = kit(key + (L ? 'L' : 'R'), (k) => f(k, L)); return L ? q : mirror(q); };
  switch (n) {
    case 'torso': return kit('t' + c, O.torso);
    case 'cape': return eq.pel ? kit('cp' + eq.pel, PEL[eq.pel]) : O.cape ? kit('c' + c, O.cape) : null;
    case 'head': { const q = kit('h' + h, (k) => { k.body([...headP(I.skin), ...(h === 'none' ? capP(I.hair) : [])], 0.0155); if (h !== 'kemik_tac') faceMarks(k, {}); hair(k, { hat: h !== 'none' }); HELM[h]?.(k); }), o = new Kit().add(q, 0, 0, 0, 0, HS); return o; }
    case 'helm': return kit('m' + h, (k) => { k.on(headP(I.skin)); HELM[h]?.(k); });
    case 'arm': return side('a' + c, O.arm);
    case 'fore': return side('f' + c, O.fore);
    case 'leg': return side('l' + c, O.leg);
    case 'shin': return side('s' + b, BOOTS[b]);
  }
}

// ---------- Hazır modele giydirme ----------
// Takım gövdelerinin yüzey tablosu: parçalar bu yüzeye göre çizildiğinden, başka bir gövdeye taşınırken ölçü buradan alınır
const REF = {}; const refOf = (n) => (REF[n] ??= (() => {
  const P = { torso: torsoP(I.slate, I.pants), arm: armP(I.tunic), fore: [...foreP(I.tunic), ...fistP(I.lea2, I.lea)], leg: legP(I.pants), shin: bootP(I.lea) }[n], k = new Kit().on(P), [y0, y1] = { torso: [-0.12, 0.6], arm: [-0.26, 0.05], fore: [-0.3, 0.04], leg: [-0.45, 0.02], shin: [-0.47, 0.06] }[n], NA = 32, NY = 24, G = new Float32Array(NA * NY);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NA; i++) { const p = k.hit(i / NA * TAU, lerp(y0, y1, j / (NY - 1)), 0, 0.5); G[j * NA + i] = max(0.02, hypot(p[0], p[2])); }
  return (a, y) => { const u = ((a / TAU) % 1 + 1) % 1 * NA, v = clamp((y - y0) / (y1 - y0)) * (NY - 1), i = Math.floor(u), j = min(NY - 2, Math.floor(v)), p = u - i, q = v - j, at = (x, z) => G[z * NA + x % NA]; return lerp(lerp(at(i, j), at(i + 1, j), p), lerp(at(i, j + 1), at(i + 1, j + 1), p), q); };
})());
// Görünüme göre başlığın boyu ve yeri, omuz parçasının ölçüsü (kol), kolun basılacağı kalınlık (lim), boyun kökünün baş ekleminden payı (boyun)
const BEDEN = { genc: { s: 0.86, t: [0.0, -0.005, 0.03], kol: 1.02, lim: 0.08 }, savasci: { s: 0.78, t: [0, 0.0, 0.045], kol: 1.22, lim: 0.098 },
  bozkir: { s: 0.76, t: [0, -0.088, -0.006], kol: 0.9, lim: 0.066, boyun: 0.1 }, kale: { s: 0.8, t: [0, -0.095, -0.004], kol: 0.98, lim: 0.072, boyun: 0.1 }, usta: { s: 0.8, t: [0, -0.1, -0.004], kol: 1.04, lim: 0.076, boyun: 0.1 },
  kristal: { etek: true, s: 0.78, t: [0, -0.09, -0.006], kol: 0.88, lim: 0.066, boyun: 0.1 }, run: { etek: true, s: 0.82, t: [0, -0.1, -0.004], kol: 1.02, lim: 0.08, boyun: 0.1 }, kor: { s: 0.84, t: [0, -0.1, -0.004], kol: 1.16, lim: 0.088, boyun: 0.1 },
  izci: { s: 0.82, t: [0, -0.095, -0.004], kol: 1.0, lim: 0.074, boyun: 0.1 }, bozkirok: { s: 0.76, t: [0, -0.088, -0.006], kol: 0.88, lim: 0.068, boyun: 0.1 }, keskin: { s: 0.82, t: [0, -0.1, -0.004], kol: 1.08, lim: 0.08, boyun: 0.1 } };
// Eldivenler, aynı takımın zırhındaki kol parçasını ve yumruğu tek başına giydirir
export const GLOVE = { sargi_eldiven: 'deri_zirh', avci_eldiven: 'avci_zirhi', demir_eldiven: 'demir_zirh', sovalye_eldiven: 'sovalye_zirhi', kristal_eldiven: 'kristal_zirh', kor_eldiven: 'kor_zirhi' };
export const neckBuf = (id) => [neckIcon(id), [0.1, 0.3, 0]];
// Kolye göğsün üstüne serilir: zincirin her noktası zırhın o noktadaki yüzeyine oturtulur, ucu büyütülür.
// Zırh takılı değilse modelin kendi göğsünün ölçüleri kullanılır: [yükseklik, derinlik]
const OLCU = { genc: [[0.25, 0.2], [0.35, 0.172], [0.45, 0.142], [0.55, 0.06]], savasci: [[0.25, 0.237], [0.35, 0.25], [0.45, 0.236], [0.55, 0.2]] };
const CHEST = (k) => (OLCU[k] ??= [0.25, 0.35, 0.45, 0.55].map((y) => [y, MODEL[k].F.torso(0, y) - 0.012]));
export function neckOn(eq, r, torso) {
  if (!eq.neck) return null; const b = arm('neck', eq.neck), T0 = CHEST(r.look), y0 = 0.42 + max(0, MODEL[r.look].h.J.armL[1] - 0.42) * (BEDEN[r.look].boyun ? 0.8 : 0), P = torso?.p, memo = {};
  const bare = (y) => { let i = 0; while (i < T0.length - 2 && y > T0[i + 1][0]) i++; const [a, u] = T0[i], [c, v] = T0[i + 1]; return lerp(u, v, clamp((y - a) / (c - a), 0, 1)); };
  const front = (x, y) => { const X = Math.round(x / 0.02), Y = Math.round(y / 0.02), k = X + ',' + Y; if (k in memo) return memo[k]; let z = bare(y) - abs(x) * 0.35; if (P) for (let i = 0; i < P.length; i += 3) if (abs(P[i] - X * 0.02) < 0.026 && abs(P[i + 1] - Y * 0.02) < 0.026) z = max(z, P[i + 2]); return (memo[k] = z); };
  const o = { p: Array.from(b.p), n: b.n, c: b.c, k: b.k, i: b.i };
  for (let i = 0; i < o.p.length; i += 3) {
    const x = b.p[i], y = b.p[i + 1], z = b.p[i + 2];
    if (y < 0.016 && abs(x) < 0.07) { o.p[i] = x * 1.3; o.p[i + 1] = y0 + y * 1.3; o.p[i + 2] = front(0, y0 - 0.06) + z * 1.3; continue; }
    const mid = 0.012 - 0.17 * (max(0, y) / 0.4) ** 1.6, ny = y0 + y * 0.55, s = sm(0.2, 0.32, y); o.p[i] = x * 1.05; o.p[i + 1] = ny; o.p[i + 2] = lerp(front(x, ny) + 0.008, -0.1, s) + (z - mid);
  }
  return o;
}
export const gloveBuf = (id) => { const c = GLOVE[id], a = kit('f' + c + 'R', (k) => OUTFIT[c].fore(k, false)); return [new Buf().add(a, -0.1, 0, 0, 0.5).add(mirror(a), 0.1, 0.02, 0.02, -0.5), [Math.PI - 0.35, 0, 0]]; };
// Kuşanılan eşyanın r modelinin üstüne gelen parçası. Eşya yoksa modelin kendi kıyafeti görünür
export function fitted(n, eq, r) {
  const S = n.slice(-1), L = S === 'L', D = MODEL[r.look], c = OUTFIT[eq.chest] ? eq.chest : 'none', b = BOOTS[eq.boots] ? eq.boots : 'none', h = HELM[eq.head] ? eq.head : 'none', O = OUTFIT[c], F = D.F[n], J = D.h.J, side = (key, f) => { const q = kit(key + S, (k) => f(k, L)); return L ? q : mirror(q); };
  Kit.shell = r.look; try {
    switch (n.replace(/[RL]$/, '')) {
      case 'torso': { if (c === 'none') return null; const y1 = J.armL[1], y2 = J.head[1] - (BEDEN[r.look].boyun || 0); return wrap(kit('t' + c, O.torso), refOf('torso'), F, (y) => (y < 0.43 ? y * y1 / 0.43 : y < 0.565 ? lerp(y1, y2, (y - 0.43) / 0.135) : y2 + y - 0.565), 1.02, null, (y) => lerp(0.62, 1, sm(-0.05, 0.06, y))); }
      case 'cape': return eq.pel ? move(kit('cp' + eq.pel, PEL[eq.pel]), J.armL[1] / 0.43) : O.cape ? move(kit('c' + c, O.cape), J.armL[1] / 0.43) : null;
      case 'head': { if (h === 'none') return null; const q = BEDEN[r.look]; return move(kit('m' + h, (k) => { k.on(headP(I.skin)); HELM[h](k); }), q.s, q.t); }
      case 'arm': { if (c === 'none') return null; return move(side('a' + c, O.arm), BEDEN[r.look].kol); }
      case 'fore': { const g = GLOVE[eq.glove] || c; return g === 'none' ? null : wrap(side('f' + g, OUTFIT[g].fore), refOf('fore'), F, (y) => y * r.len[n] / 0.26); }
      case 'leg': return c === 'none' || BEDEN[r.look].etek ? null : wrap(side('l' + c, O.leg), refOf('leg'), F, (y) => y * -r['shin' + S].position.y / 0.42, 1, r.fit[n]);
      case 'shin': return b === 'none' ? null : wrap(side('s' + b, BOOTS[b]), refOf('shin'), F, (y) => y * (r.hip + r[n].position.y) / 0.478, 1, r.fit[n]);
    }
  } finally { Kit.shell = null; }
}
export const gizle = (eq) => (OUTFIT[eq.chest] && eq.chest !== 'none' ? 1 : 0) | (HELM[eq.head] ? 2 : 0);
// Kuşanılan parçanın altında kalan saç ve omuzluk içeri bastırılır, dışarı taşmaz. (p, i, kemik) köşeyi yerinde değiştirir
export function press(look, eq) {
  const J = MODEL[look].h.J, L = [];
  if (HELM[eq.head]) { const q = BEDEN[look], C = V3.add(J.head, add(q.t, HC, q.s)), R = [0.158, 0.164, 0.178].map((v) => v * q.s); L.push((p, i, b) => { if (b !== 'head') return; const d = [0, 1, 2].map((j) => (p[i + j] - C[j]) / R[j]), l = hypot(...d), low = d[1] < -0.12 && d[2] > 0.15; if (l > 1 && !low && d[1] > -0.95) for (let j = 0; j < 3; j++) p[i + j] = C[j] + d[j] / l * R[j]; }); }
  if (eq.chest && OUTFIT[eq.chest]) { const lim = BEDEN[look].lim; L.push((p, i, b) => { const S = b.slice(-1); if (b.slice(0, 3) !== 'arm') return; const A = J['arm' + S], B = J['fore' + S], u = V3.sub(B, A), q = [p[i], p[i + 1], p[i + 2]], t = clamp(V3.dot(V3.sub(q, A), u) / V3.dot(u, u)), c = add(A, u, t), d = V3.sub(q, c), l = hypot(...d); if (l > lim) for (let j = 0; j < 3; j++) p[i + j] = c[j] + d[j] / l * (lim + (l - lim) * 0.12); }); }
  return L.length ? (p, i, b) => { for (const f of L) f(p, i, b); } : null;
}
