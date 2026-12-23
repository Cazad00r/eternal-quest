// Zanaat eşyalarının modelleri: usta işi bir gövde yeni renge boyanır, üstüne yaratık parçaları (diş, tüy, çekirdek, kök) çakılır.
import * as T from '../vendor/three.module.min.js';
import { V3, sin, cos, PI, max, abs } from './kit.js';
import { WEAPONS, SHIELDS, RINGS, NECKS, horn, shard, polar } from './arms.js';
import { OUTFIT, BOOTS, HELM, GLOVE } from './outfit.js';
import { BOWTIP } from './silahlik.js';

const TAU = PI * 2, col = (h) => new T.Color(h).toArray();
// Gövdenin açık koyu dağılımı korunur, renkleri değişir. p: [koyu, açık] mat, metal ve ışıklı yüzeyler için
function boya(fn, { mat, met = mat, isik }, ek) {
  const M = [mat, met, isik].map((q) => q && q.map(col));
  return (k, L) => {
    const s = k.c.length; fn(k, L);
    for (let i = s; i < k.c.length; i += 4) { const m = k.c[i + 3], q = M[m > 1.5 ? 2 : m > 0.3 ? 1 : 0]; if (!q) continue; const l = k.c[i] * 0.3 + k.c[i + 1] * 0.59 + k.c[i + 2] * 0.11, t = Math.min(1, (l / (m > 1.5 ? 1 : 0.75)) ** 0.5); for (let j = 0; j < 3; j++) k.c[i + j] = (q[0][j] + (q[1][j] - q[0][j]) * t) * (m > 1.5 ? 1 : 0.55 + 0.75 * t); }
    ek?.(k, L);
  };
}
const DIS = ['#c9b488/b', '#f8f0d8/b'], dis = (k, a, b, c, r = 0.02) => horn(k, [a, b, c], r, ...DIS, { n: 7, ridge: 0.04 });
const tuy = (k, a, d, l, w, c, c2) => k.lock([a, V3.add(a, d, l * 0.35), V3.add(a, d, l * 0.7), V3.add(a, d, l)], w, { up: [0, 1, 0], c, c2, t: 0.18, n: 6 });
const nal = (k, z, r, h, c) => k.tube((t) => [cos(t * TAU) * r, sin(t * TAU) * r, z], () => h, { c, m: 1, cl: true, n: 14, k: 5 });

// ---------- Silahlar ----------
const P1 = { mat: ['#3a2414', '#b08a5a'], met: ['#4a3a2c', '#c9a878'] }, P2 = { mat: ['#35302a', '#9a9184'], met: ['#4a463f', '#b9b0a0'], isik: ['#ff8a1a', '#ffd070'] }, P3 = { mat: ['#171220', '#6a5a86'], met: ['#221a30', '#8c78b0'], isik: ['#8adf3a', '#d8ff9a'] }, P4 = { mat: ['#0d0a18', '#4a3a78'], met: ['#171028', '#8a74d8'], isik: ['#8a3aff', '#e0b0ff'] };
Object.assign(WEAPONS, {
  z_dis_balta: boya(WEAPONS.savas_baltasi, P1, (k) => { for (let i = 0; i < 5; i++) { const t = (i - 2) / 2, z = 0.72 + t * 0.15; dis(k, [0.17 - abs(t) * 0.02, 0, z], [0.25, 0, z + t * 0.02], [0.31, 0, z + 0.05 + t * 0.03], 0.024); } dis(k, [-0.03, 0, 0.74], [-0.13, 0, 0.77], [-0.19, 0, 0.88], 0.034); for (const s of [1, -1]) tuy(k, [0, s * 0.02, 0.56], [s * 0.15, 0, -1], 0.2, 0.02, '#6d6a68/f', '#a9a39c/f'); }),
  z_dis_yay: boya(WEAPONS.av_yayi, P1, (k) => { for (const s of [1, -1]) { dis(k, [0, -0.02, s * 0.3], [0, -0.1, s * 0.34], [0, -0.12, s * 0.45], 0.022); dis(k, [0, -0.02, s * 0.18], [0, -0.075, s * 0.2], [0, -0.09, s * 0.28], 0.017); nal(k, s * 0.12, 0.026, 0.007, '#c9a052'); } }),
  z_dis_asa: boya(WEAPONS.gezgin_asasi, P1, (k) => { polar(4, (x, y) => dis(k, [x * 0.03, y * 0.03, 0.58], [x * 0.13, y * 0.13, 0.68], [x * 0.07, y * 0.07, 0.86], 0.03)); k.blob([0, 0, 0.7], [0.045, 0.045, 0.05], { c: '#ffb04a', m: 1.9, e: 1 }); for (const s of [1, -1]) tuy(k, [0, s * 0.02, 0.5], [s * 0.2, 0.1, -1], 0.22, 0.02, '#6d6a68/f', '#a9a39c/f'); }),
  z_cekirdek_topuz: boya(WEAPONS.topuz, P2, (k) => { polar(6, (x, y, a, i) => shard(k, [x * 0.05, y * 0.05, 0.7 + (i % 2) * 0.05], [x * 0.17, y * 0.17, 0.72 + (i % 2) * 0.09], 0.055, '#6f6a62', '#a39c90', { n: 5, m: 0, sq: 0.8 })); for (const s of [1, -1]) k.blob([0, s * 0.085, 0.74], [0.042, 0.035, 0.05], { c: '#ffb03a', m: 1.95, e: 1 }); shard(k, [0, 0, 0.8], [0, 0, 0.98], 0.05, '#ff9a2a', '#ffe09a', { n: 6, m: 1.9 }); nal(k, 0.55, 0.034, 0.012, '#8a7a5a'); }),
  z_cekirdek_yay: boya(WEAPONS.kusatma_yayi, P2, (k) => { k.blob([0, -0.045, 0], [0.028, 0.035, 0.06], { c: '#ffb03a', m: 1.95, e: 1 }); for (const s of [1, -1]) { shard(k, [0, -0.03, s * 0.24], [0, -0.13, s * 0.34], 0.04, '#6f6a62', '#a39c90', { n: 5, m: 0 }); shard(k, [0, -0.03, s * 0.42], [0, -0.1, s * 0.52], 0.03, '#ff9a2a', '#ffe09a', { n: 5, m: 1.85 }); } }),
  z_cekirdek_asa: boya(WEAPONS.gezgin_asasi, P2, (k) => { polar(5, (x, y, a, i) => shard(k, [x * 0.045, y * 0.045, 0.56], [x * 0.14, y * 0.14, 0.76 + (i % 2) * 0.07], 0.045, '#6f6a62', '#a39c90', { n: 5, m: 0 })); shard(k, [0, 0, 0.62], [0, 0, 0.92], 0.075, '#ff9a2a', '#ffe09a', { n: 6, m: 1.9, sq: 0.9 }); }),
  z_cadi_mizrak: boya(WEAPONS.av_mizragi, P3, (k) => { for (const s of [1, -1]) k.sheet((u, v) => { const a = u * 1.9, r = 0.3 - 0.02 * u, w = 0.085 * (1 - u) ** 0.8; return [0.02 + sin(a) * r * 0.95 + cos(a) * 0 - v * w * sin(a) * 0.4, s * 0.012 * (1 - v) * (1 - u * 0.7), 0.98 + 0.05 * u - (1 - cos(a)) * r - v * w]; }, { c: '#8c78b0', m: 1, tc: '#d8c8ff', tm: 1, r: [0, 0, 0, 0.3], lip: 0, nu: 16, nv: 4, t: 0, bk: false, ao: false, flip: s < 0, o: [0.1, -s, 0.8] }); for (let i = 0; i < 6; i++) tuy(k, [0, (i % 2 ? 1 : -1) * 0.02, 0.8 - i * 0.02], [cos(i * 2.1) * 0.5, sin(i * 2.1) * 0.5, -1], 0.24, 0.026, '#1c1628/f', i % 3 ? '#4a3a6a/f' : '#8a5ad0/f'); k.blob([0, 0, 0.86], [0.03, 0.03, 0.035], { c: '#a8f04a', m: 1.95, e: 1 }); }),
  z_cadi_yay: boya(WEAPONS.uzun_yay, P3, (k) => { for (const s of [1, -1]) for (let i = 0; i < 6; i++) tuy(k, [0, -0.02 - i * 0.002, s * (0.17 + i * 0.075)], [0.12 * (i % 2 ? 1 : -1), -0.75, s * -0.55], 0.2 - i * 0.014, 0.026, '#1c1628/f', i % 3 ? '#4a3a6a/f' : '#8a5ad0/f'); k.blob([0, -0.035, 0], [0.02, 0.022, 0.035], { c: '#a8f04a', m: 1.95, e: 1 }); }),
  z_cadi_asa: boya(WEAPONS.mese_asa, P3, (k) => { for (let i = 0; i < 9; i++) tuy(k, [cos(i * 0.7) * 0.03, sin(i * 0.7) * 0.03, 0.62 - (i % 3) * 0.03], [cos(i * 0.7) * 0.75, sin(i * 0.7) * 0.75, -0.8], 0.22, 0.027, '#1c1628/f', i % 3 ? '#4a3a6a/f' : '#8a5ad0/f'); }),
  z_gece_hancer: boya(WEAPONS.golge_hanceri, P4, (k) => { for (const s of [1, -1]) shard(k, [s * 0.03, 0, 0.09], [s * 0.12, 0, 0.17], 0.02, '#5a2fb0', '#c08aff', { n: 5, m: 1.8 }); shard(k, [0, 0, -0.13], [0, 0, -0.2], 0.022, '#8a3aff', '#e0b0ff', { n: 6, m: 1.9 }); for (let i = 0; i < 4; i++) shard(k, [-0.02, 0, 0.2 + i * 0.07], [-0.07 + i * 0.006, 0, 0.25 + i * 0.07], 0.015, '#2a1a48', '#8a74d8', { n: 4, m: 1 }); }),
  z_gece_yay: boya(WEAPONS.hukumdar_yayi, P4, (k) => { for (const s of [1, -1]) for (let i = 0; i < 3; i++) shard(k, [0, -0.02, s * (0.2 + i * 0.14)], [0, -0.13 + i * 0.02, s * (0.28 + i * 0.15)], 0.026, '#6a2fd8', '#d0a0ff', { n: 5, m: 1.85 }); k.tube((t) => [0, -0.05 + cos(t * TAU) * 0.05, sin(t * TAU) * 0.075], () => 0.008, { c: '#c08aff', m: 1.9, cl: true, n: 22, k: 5 }); }),
  z_gece_asa: boya(WEAPONS.gezgin_asasi, P4, (k) => { k.blob([0, 0, 0.74], [0.08, 0.08, 0.085], { c: '#120c22', m: 0.95, e: 1, n: 18, k: 11 }); for (const s of [1, -1]) { k.blob([0, s * 0.06, 0.74], [0.04, 0.028, 0.055], { c: '#a24bff', m: 1.95, e: 1, n: 14, k: 8 }); k.blob([0, s * 0.082, 0.74], [0.01, 0.012, 0.045], { c: '#0a0614', m: 0.5, e: 1, n: 8, k: 6 }); horn(k, [[s * 0.05, 0, 0.6], [s * 0.18, 0, 0.72], [s * 0.12, 0, 0.93]], 0.026, '#171028', '#8a74d8', { m: 1, n: 12 }); } horn(k, [[0, 0, 0.8], [0, 0, 0.9], [0, 0, 1.0]], 0.024, '#171028', '#8a74d8', { m: 1 }); }),
});
for (const [a, b] of [['z_dis_yay', 'av_yayi'], ['z_cekirdek_yay', 'kusatma_yayi'], ['z_cadi_yay', 'uzun_yay'], ['z_gece_yay', 'hukumdar_yayi']]) BOWTIP[a] = BOWTIP[b];

// ---------- Kalkan, okluk, kitap ----------
const PK = { mat: ['#4a1c12', '#d98a5e'], met: ['#5a4a3a', '#d8c09a'] };
Object.assign(SHIELDS, {
  z_kabuk: boya(SHIELDS.kabuk_kalkan, PK, (k) => { polar(10, (c, s) => horn(k, [[0.03, c * 0.37, s * 0.37], [0.05, c * 0.44, s * 0.44], [0.1, c * 0.5, s * 0.5]], 0.034, '#8a3322/k', '#f6d2aa/k', { n: 6 })); polar(5, (c, s) => k.blob([0.11, c * 0.2, s * 0.2], [0.03, 0.045, 0.045], { c: '#c2603f/k', e: 0.9 })); }),
  z_kabuk_okluk: boya(SHIELDS.deri_okluk, PK, (k) => { for (let j = 0; j < 4; j++) polar(5, (x, y) => k.blob([x * 0.07, y * 0.07, 0.07 + j * 0.095], [0.028, 0.028, 0.055], { c: j % 2 ? '#c2603f/k' : '#a8452c/k', e: 0.7, n: 8, k: 5 }), j * 0.6); }),
  z_kabuk_kitap: boya(SHIELDS.cirak_kitabi, PK, (k) => { for (const s of [1, -1]) { k.blob([s * 0.036, 0, 0], [0.02, 0.062, 0.085], { c: '#a8452c/k', e: 0.95, n: 14, k: 8 }); for (let i = 0; i < 3; i++) k.blob([s * 0.053, 0, (i - 1) * 0.045], [0.009, 0.04 - abs(i - 1) * 0.012, 0.014], { c: '#e0a070/k', e: 0.9, n: 8, k: 5 }); } }),
});
RINGS.z_spor = boya(RINGS.bakir_yuzuk, { mat: ['#4a3a2a', '#a88a5a'], met: ['#4a4030', '#c0a870'], isik: ['#7a3aa0', '#c88af0'] }, (k) => { for (const [x, y, z, r] of [[0, 0.5, 0, 0.15], [-0.17, 0.4, 0.05, 0.085], [0.16, 0.42, 0.04, 0.1]]) { k.tube([[x, y - r * 1.1, z], [x, y, z]], () => r * 0.32, { c: '#e8dcc8', n: 4, k: 7 }); k.blob([x, y, z], [r, r * 0.66, r], { c: '#a24bd0', m: 0, e: 1, n: 14, k: 8 }); for (let i = 0; i < 4; i++) k.stud([x + cos(i * 1.7) * r * 0.62, y + r * 0.36, z + max(0.2, abs(sin(i * 1.7))) * r * 0.7], r * 0.16, '#f6d8ff', 1.8); } });
NECKS.z_kemik = boya(NECKS.kurt_kolye, { mat: ['#3a3440', '#d8cfb4'], met: ['#5a5060', '#b9b0a0'] }, (k) => { k.blob([0, -0.045, 0.03], [0.034, 0.034, 0.028], { c: '#e2d8bc', e: 0.95, n: 14, k: 9 }); k.blob([0, -0.078, 0.036], [0.02, 0.014, 0.018], { c: '#cbbd94', e: 0.7 }); for (const s of [-1, 1]) { k.blob([s * 0.0125, -0.045, 0.054], [0.009, 0.0095, 0.007], { c: '#17120d', e: 1, n: 8, k: 5 }); k.stud([s * 0.0125, -0.045, 0.06], 0.0042, '#7fd8ff', 1.95); } });

// ---------- Giyilenler ----------
OUTFIT.z_kurt = { ...OUTFIT.avci_zirhi }; for (const n of ['torso', 'arm', 'fore', 'leg']) OUTFIT.z_kurt[n] = boya(OUTFIT.avci_zirhi[n], { mat: ['#231f1e', '#bdb6ad'], met: ['#4a3a28', '#d0a868'] });
{ const t = OUTFIT.z_kurt.torso; OUTFIT.z_kurt.torso = (k) => { t(k); for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.2, p = k.hit(a, 0.4 - abs(i - 3) * -0.012, 0.03); dis(k, p, V3.add(p, [0, -0.035, 0.012]), V3.add(p, [0, -0.075, 0.004]), 0.0115); } }; }
const PG = { mat: ['#0c0a14', '#4a3d6e'], met: ['#151020', '#7a68b0'], isik: ['#ff5a1a', '#ffc070'] }, sv = OUTFIT.sovalye_zirhi;
OUTFIT.z_golge = { torso: boya(sv.torso, PG, (k) => { for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const p = k.hit(s * (0.18 + i * 0.17), 0.36 - i * 0.03, 0.02), n = k.grad(p); shard(k, p, V3.add(V3.add(p, n, 0.03), [s * 0.02, 0.055, 0], 1), 0.014, '#ff6a1a', '#ffc070', { n: 5, m: 1.9 }); } }), cape: boya(sv.cape, { mat: ['#08060e', '#3a2a5e'], met: ['#1a1428', '#8a5ad0'] }), arm: boya(sv.arm, PG), fore: boya(sv.fore, PG), leg: boya(sv.leg, PG) };
OUTFIT.z_ipek = { fore: boya(OUTFIT.avci_zirhi.fore, { mat: ['#4a4658', '#f2f2fa'], met: ['#6a6478', '#e0dcf0'] }, (k) => { for (const x of [-0.03, -0.01, 0.01, 0.03]) horn(k, [[x + 0.004, -0.27, 0.02], [x + 0.006, -0.3, 0.035], [x + 0.004, -0.335, 0.03]], 0.0095, '#3a3448', '#a8a0c0', { m: 0.9, n: 5 }); }) }; GLOVE.z_ipek = 'z_ipek';
BOOTS.z_balcik = boya(BOOTS.iz_botu, { mat: ['#1e2612', '#8a9a52'], met: ['#3a3a24', '#b0a860'], isik: ['#8adf3a', '#d8ff9a'] }, (k) => { for (let i = 0; i < 7; i++) { const a = i * 0.9; k.blob([sin(a) * 0.07, -0.12 - i * 0.032, cos(a) * 0.07], [0.02, 0.016, 0.02], { c: i % 2 ? '#7d9a42/w' : '#5f7a34/w', e: 0.95, n: 8, k: 5 }); } });
const uc = (s, a, b) => [[s * a[0], a[1], a[2]], [s * b[0], b[1], b[2]]];
HELM.z_goblin = boya(HELM.goblin_migferi, { mat: ['#2a1a10', '#8a5a34'], met: ['#4a3418', '#d9a85a'] }, (k) => { for (const s of [-1, 1]) { const [a, b] = uc(s, [0.14, 0.27, 0.05], [0.235, 0.3, 0.12]); dis(k, a, b, [s * 0.2, 0.43, 0.17], 0.03); } for (let i = 0; i < 5; i++) tuy(k, [0, 0.42 - i * 0.012, -0.05 - i * 0.03], [0.08 * (i - 2), 0.7, -0.75], 0.2, 0.024, '#7a1712/f', i % 2 ? '#c43a30/f' : '#e8b050/f'); });
HELM.z_kok = boya(HELM.deri_baslik, { mat: ['#2e2012', '#8a6640'], met: ['#4a3a20', '#b08a4a'] }, (k) => {
  const yap = (p, s) => { for (const q of [-1, 1]) k.blob(V3.add(p, [q * 0.018, 0.008, 0]), [0.024, 0.006, 0.013], { c: q * s > 0 ? '#8fd05a' : '#6fae3a', e: 0.85, n: 8, k: 4, rot: [0.3, 0, q * 0.5] }); };
  for (const s of [-1, 1]) { const A = [s * 0.12, 0.34, -0.02], B = [s * 0.24, 0.42, -0.03], C = [s * 0.27, 0.58, -0.05]; horn(k, [A, B, C], 0.034, '#5e4028/b', '#a98052/b', { n: 12, ridge: 0.08 }); horn(k, [B, [s * 0.34, 0.45, 0], [s * 0.4, 0.54, 0.01]], 0.019, '#6a4a30/b', '#a98052/b', { n: 8 }); horn(k, [[s * 0.25, 0.49, -0.04], [s * 0.19, 0.55, 0], [s * 0.17, 0.64, 0.01]], 0.015, '#6a4a30/b', '#a98052/b', { n: 7 }); yap(C, s); yap([s * 0.4, 0.54, 0.01], s); yap([s * 0.17, 0.64, 0.01], s); }
  k.tube((t) => { const a = t * TAU; return [sin(a) * 0.178, 0.262 + 0.02 * sin(a * 5) + 0.035 * max(0, -cos(a)) * -1, -0.026 + cos(a) * 0.196]; }, (u) => 0.016 + 0.004 * sin(u * 40), { c: '#6a4a30/b', c2: '#8a6640/b', cl: true, n: 44, k: 7, ridge: 0.08 }); k.blob([0, 0.3, 0.172], [0.024, 0.032, 0.014], { c: '#8aff9a', m: 1.9, e: 1 });
});
