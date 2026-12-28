// Açık dünya: yükseklik, bölgeler, nehir ve göl, yollar, bitki örtüsü, yapılar ve yürünebilir alan.
import * as YA from './yasam.js';
import { duran } from './cizim.js';
import { topluGolge } from './suru.js';
import * as UF from './ufalt.js';
import * as T from '../vendor/three.module.min.js';
import { Buf, merge } from './geo.js';
import { propMat, instMat, uni, KARG } from './models.js';
import { tex, nor, kab, GLSL, L, SCALE } from './doku.js';
const cimen = { value: 1 }; // çimen çiziliyorsa dipleri koyulaşır
import { CLOUD, SUN } from './look.js';
import { build as buildVillage } from './koy.js';
import { floraGeos, leafMat, grassField, grassCull } from './flora.js';
import { V } from './yer.js';
import { deniz, bosluk, DOSEME, BATIK, ADA } from './kita.js';
import { kur as kiyiKur } from './kiyi.js';
import { TAS, YOL, UST, PIR } from './zemin.js';
import { pisir } from './pisir.js';
import { ZONES, RIVER, LAKE, BRIDGES, ROADS, RIDGES, SHRINES, ARENA, CAMPS, PONDS, ISLE, QUESTS, SIDES, BOARD, PORTAL, ELITES, HELL } from './data.js';
export { uni };

const { sin, cos, abs, min, max, hypot, floor, PI, atan2, sqrt } = Math;
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, rr = (a, b) => a + rnd() * (b - a);
const sat = (v) => (v < 0 ? 0 : v > 1 ? 1 : v), ss = (v, a, b) => { v = sat((v - a) / (b - a)); return v * v * (3 - 2 * v); }, mix = (a, b, k) => a + (b - a) * k;
const seg = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = sat(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); return hypot(x - ax - dx * t, z - az - dz * t); };
const noise = (x, z) => sin(x * 0.31 + z * 0.17) * 0.5 + sin(x * 0.13 - z * 0.37 + 2) * 0.35 + sin(x * 0.83 + z * 0.71) * 0.15;
function smoothLine(P, n = 6) {
  const o = []; for (let i = 0; i < P.length - 1; i++) { const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const t = k / n, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); o.push([f(0), f(1)]); } }
  o.push(P[P.length - 1]); return o;
}
export const RIV = smoothLine(RIVER), ROAD = ROADS.map((r) => smoothLine(r));

// ---------- Izgaralar ----------
export const O = -240, N = 480; const C2 = 2, M2 = N / C2 + 1;
const grid = () => new Float32Array(M2 * M2).fill(99), rivD = grid(), roadD = grid(), ridD = grid();
const stamp = (g, ax, az, bx, bz, reach, off = 0) => { const i0 = max(0, floor((min(ax, bx) - reach - O) / C2)), i1 = min(M2 - 1, floor((max(ax, bx) + reach - O) / C2) + 1), j0 = max(0, floor((min(az, bz) - reach - O) / C2)), j1 = min(M2 - 1, floor((max(az, bz) + reach - O) / C2) + 1); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = seg(O + i * C2, O + j * C2, ax, az, bx, bz) - off, k = j * M2 + i; if (d < g[k]) g[k] = d; } };
for (let i = 0; i < RIV.length - 1; i++) stamp(rivD, ...RIV[i], ...RIV[i + 1], 24);
for (const r of ROAD) for (let i = 0; i < r.length - 1; i++) stamp(roadD, ...r[i], ...r[i + 1], 14);
for (const r of RIDGES) stamp(ridD, r[0], r[1], r[2], r[3], 24, r[4]);
const bil = (g, n, c, x, z) => { let a = (x - O) / c, b = (z - O) / c; a = a < 0 ? 0 : a > n - 1.001 ? n - 1.001 : a; b = b < 0 ? 0 : b > n - 1.001 ? n - 1.001 : b; const i = a | 0, j = b | 0, u = a - i, v = b - j, k = j * n + i; return (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + n] * (1 - u) + g[k + n + 1] * u) * v; };
export const riverDist = (x, z) => bil(rivD, M2, C2, x, z), roadDist = (x, z) => bil(roadD, M2, C2, x, z);
const lakeIn = V ? deniz : (x, z) => { let v = LAKE[2] + noise(x * 0.5, z * 0.5) * 4 - hypot((x - LAKE[0]) * 0.85, z - LAKE[1]); if (x < -120 && z > 125) for (const [a, b, r] of PONDS) v = max(v, r + noise(x * 1.4, z * 1.4) * 1.5 - hypot(x - a, z - b)); return v; };
const isle = (x, z) => hypot(x - ISLE[0], z - ISLE[1]);
// Uç bölgeler için sınırın dışa açıldığı yönler: [açı, genişlik, miktar]
const BUMP = V ? [[2.62, 0.34, 26], [0.45, 0.34, 24], [-0.85, 0.3, 26], [-2.28, 0.3, 24]] : [[2.356, 0.3, 42], [0.83, 0.32, 28], [-2.2, 0.3, 28], [-0.93, 0.2, 24]];
const bump = (a) => { let v = 0; for (let i = 0; i < BUMP.length; i++) { const q = BUMP[i]; v += q[2] * Math.exp(-(((a - q[0]) / q[1]) ** 2)); } return v; };
const border = (x, z) => { const a = atan2(z, x); return hypot(x, z) * (1 - 0.06 * sin(a * 2) ** 2) - (212 + 7 * sin(a * 3 + 1) + 5 * sin(a * 7)) - bump(a); }; // artı: dışarıda
const HALF = 4.35, WALK = 5; // nehirde diz boyuna, sınırda ilk yamaca kadar yürünür

// Eksi değer yürünebilir demektir
export function sdf(x, z) {
  const il = isle(x, z); if (il < 32) return il - ISLE[2] + 0.6;
  let ds = 9; if (V) { for (let i = 0; i < DOSEME.length; i++) { const q = DOSEME[i]; ds = min(ds, max(abs(x - q[0]) - q[2], abs(z - q[1]) - q[3])); } if (ds < -0.5) return ds; }
  let w = HALF - riverDist(x, z);
  if (w > -3) for (let i = 0; i < BRIDGES.length; i++) { const q = BRIDGES[i]; w = min(w, max(abs(z - q[1]) - 1.75, abs(x - q[0]) - 11)); }
  const ar = G.sealed ? 0.6 - abs(hypot(x - ARENA[0], z - ARENA[1]) - ARENA[2]) : -9;
  if (V) return min(ds, max(w, lakeIn(x, z) - 0.6, bosluk(x, z), border(x, z) - WALK * (1 - ss(z, 60, 130) * (1 - ss(abs(x), 190, 230)))));
  return max(w, lakeIn(x, z) - 0.6, border(x, z) - WALK * (1 - ss(z, 60, 130) * (1 - ss(abs(x), 190, 230))), ar);
}
export const G = { sealed: !V };
// Açık arazinin ortası: iki metrelik karenin köşeleri ve ortası sınırdan, sudan ve mühürden en az beş metre içerideyse karenin tamamı güvenlidir.
// Yaratıkların çoğu orada dolaşır; o karelerde pahalı sınır hesabı hiç yapılmaz. Kareler ilk basıldığında ölçülür
const GN2 = N / 2, GUV = new Uint8Array(GN2 * GN2), acik = (x, z) => sdf(x, z) < -5 && (V || abs(hypot(x - ARENA[0], z - ARENA[1]) - ARENA[2]) > 5.6);
export function guvenli(x, z) {
  const i = floor((x - O) / 2), j = floor((z - O) / 2); if (!(i >= 0 && j >= 0 && i < GN2 && j < GN2)) return false; const k = j * GN2 + i; let v = GUV[k];
  if (!v) { const a = O + i * 2, b = O + j * 2; v = GUV[k] = acik(a + 1, b + 1) && acik(a, b) && acik(a + 2, b) && acik(a, b + 2) && acik(a + 2, b + 2) ? 2 : 1; } return v === 2;
}

// ---------- Bölge ağırlıkları ----------
const wz = new Float32Array(ZONES.length);
function weights(x, z) {
  const nx = x + noise(x * 0.35, z * 0.35) * 9, nz = z + noise(z * 0.33 + 5, x * 0.33) * 9; let s = 0;
  for (let i = 0; i < ZONES.length - 1; i++) { const q = ZONES[i]; let d = hypot(nx - q.x, nz - q.z) / q.r; if (q.id === 'kul') d = min(d, hypot(nx - HELL[0], nz - HELL[1]) / 27); const w = d > 1.18 ? 0 : (1 - ss(d, 0.72, 1.18)) * (i === 0 ? 4 : i === 1 ? 0.8 : 1.6); wz[i] = w; s += w; }
  const f = max(0, 0.6 - s * 0.8); wz[ZONES.length - 1] = f; s += f || 1e-6; for (let i = 0; i < ZONES.length; i++) wz[i] /= s; return wz;
}
export const zoneAt = (x, z) => { weights(x, z); let b = 0; for (let i = 1; i < ZONES.length; i++) if (wz[i] > wz[b]) b = i; return ZONES[b]; };

// ---------- Yükseklik ----------
const EL = V ? { fener: 2.4, asili: 1.6, kiyi: 0 } : { buz: 3.6, kaya: 2.2, kul: 0.8, tapinak: 1.4, kurt: 1.3, bog: -0.75 }, HN = N + 1, HF = new Float32Array(HN * HN);
// Yapı ve tarla altındaki düzlükler: [x, z, iç yarıçap, dış yarıçap, yükseklik]
const PADS = V ? [[14, 16, 8, 14, 0.35], [-19, -9, 5, 10, 0.4]] : [[24, 26, 11, 19, 0.4], [24.5, 1, 8, 13, 0.35], [3.4, 20.4, 3.6, 8, 0.35]];
function rawH(x, z) {
  let h = 1.25 * (1 + sin(x * 0.043 + z * 0.021) * 0.55 + sin(z * 0.052 - x * 0.03 + 1.3) * 0.45) + noise(x * 0.4, z * 0.4) * 0.35;
  for (const q of ZONES) if (EL[q.id]) h += EL[q.id] * (1 - ss(hypot(x - q.x, z - q.z) / q.r, 0.45, 1.2));
  h = mix(0.35, h, ss(hypot(x, z), 14, 40)); const ar = hypot(x - ARENA[0], z - ARENA[1]); if (ar < 34) h = mix(1.6, h, ss(ar, 18, 34));
  for (const [px, pz, a, b, y] of PADS) { const d = hypot(x - px, z - pz); if (d < b) h = mix(y, h, ss(d, a, b)); }
  const rd = bil(ridD, M2, C2, x, z); if (rd < 5) h += ((5.2 + noise(x * 0.9, z * 0.9) * 1.9) * ss(5 - rd, 0, 11.5) + noise(x * 2.1, z * 2.1) * 0.5 * ss(3 - rd, 0, 5));
  for (const [bx, bz] of BRIDGES) { const d = hypot(x - bx, z - bz); if (d < 26) h = mix(0.4, h, ss(d, 12, 26)); }
  const rv = riverDist(x, z); if (rv < 9) h = mix(-2.1, h, ss(rv, 2.2, 7.6));
  const lk = lakeIn(x, z); if (lk > -6) h = mix(h, -2.6, ss(lk, -4.5, 5));
  if (V) {
    const sz = hypot(x + 128, z - 62) + noise(x * 0.6, z * 0.6) * 7; if (sz < 58) h = mix(-0.74 + noise(x * 1.15, z * 1.15) * 0.42, h, max(ss(sz, 38, 58), 1 - ss(roadDist(x, z), 1.5, 5)));
    const cm = hypot(x - 132, z - 66); if (cm < 62) h = mix(0.55 + sin(x * 0.16 + z * 0.07) * 0.28 + noise(x * 0.5, z * 0.5) * 0.3, h, ss(cm, 40, 62));
    const bt = hypot(x - BATIK[0], z - BATIK[1]); if (bt < 26) h = mix(-0.92 + noise(x * 1.3, z * 1.3) * 0.16, h, ss(bt, 14, 26));
    const vd = bosluk(x, z); if (vd > -2) h = mix(h, -3.4, ss(vd, -1.2, 1.6));
  }
  const b = border(x, z); if (b > -7) { const sea = ss(z, 60, 130) * (1 - ss(abs(x), 190, 230)); h = mix(h + ss(b, -5, 26) * (13 + noise(x * 1.2, z * 1.2) * 4) + ss(b, WALK + 0.5, WALK + 6) * (5 + noise(x * 0.8, z * 0.8) * 2), mix(h, -3.2, ss(b, -7, 7)), sea); }
  const il = isle(x, z); if (il < 42) h = mix(il < ISLE[2] + 1 ? 1.5 + noise(x * 1.5, z * 1.5) * (V ? 0 : 0.2) : mix(1.5, -3.4, ss(il, ISLE[2], ISLE[2] + 5)), h, ss(il, 33, 42));
  return h;
}
for (let j = 0; j < HN; j++) for (let i = 0; i < HN; i++) HF[j * HN + i] = rawH(O + i, O + j);
export const terrain = (x, z) => bil(HF, HN, 1, x, z);
// Karakterlerin bastığı yükseklik (köprü tablaları dahil)
export function H(x, z) { if (V) for (let i = 0; i < DOSEME.length; i++) { const q = DOSEME[i]; if (abs(x - q[0]) < q[2] + 0.3 && abs(z - q[1]) < q[3] + 0.3) return q[4]; }
  if (!V && x < -17.4 && x > -26.6 && z > 10.6 && z < 18.5 && (z < 17.4 || abs(x + 22) < 1.1)) return z < 17.4 ? 0.86 : z < 17.95 ? 0.82 : 0.7; const h = terrain(x, z); if (h < 1.2) for (let i = 0; i < BRIDGES.length; i++) { const q = BRIDGES[i], a = abs(x - q[0]); if (a < 9.4 && abs(z - q[1]) < 2) return max(h, 0.42 + 0.55 * (1 - (a / 9.4) ** 2)); } return h; }

// Suyun derinliği (kuruda eksi) ve ayağın bastığı zemin
export const onBridge = (x, z) => (V && DOSEME.some(([a, b, u, v]) => abs(x - a) < u + 0.3 && abs(z - b) < v + 0.3)) || BRIDGES.some((b) => abs(x - b[0]) < 9.4 && abs(z - b[1]) < 2);
export const depth = (x, z) => -0.5 - H(x, z);
export const KAR = { v: 0 }; // mevsimin kar örtüsü (mevsim.js yazar)
export function surface(x, z, zone) {
  if (onBridge(x, z) || evde(x, z)) return 'wood'; if (depth(x, z) > 0.06) return 'su'; if (hypot(x - ISLE[0], z - ISLE[1]) < 20 || hypot(x - ARENA[0], z - ARENA[1]) < 15 || SHRINES.some((q) => hypot(x - q[0], z - q[1]) < 1.6)) return 'stone';
  const s = hypot(terrain(x + 0.5, z) - terrain(x - 0.5, z), terrain(x, z + 0.5) - terrain(x, z - 0.5)); if (zone === 'cam') return s > 0.55 ? 'stone' : 'snow'; if (zone === 'fener') return 'stone'; if (zone === 'buz' || (KAR.v > 0.6 && s < 0.5 && zone !== 'kul' && zone !== 'yarik' && roadDist(x, z) > 2.2 && hypot(x - 1, z) > 9)) return 'snow'; if (s > 0.55 || zone === 'kaya') return 'stone'; if (hypot(x - 1, z) < 11 && roadDist(x, z) < 3.4) return 'stone'; return roadDist(x, z) < 1.8 || zone === 'kul' ? 'dirt' : 'grass';
}
// ---------- Çarpışma ----------
// Her karenin listesinde en geniş engelin erimi (R) de durur: noktaya ondan uzak kareye hiç bakılmaz
const CELL = 8, hash = new Map(), hk = (i, j) => i * 1000 + j, put = (x, z, o) => { const k = hk(floor(x / CELL), floor(z / CELL)) | 0; let a = hash.get(k); if (!a) { a = []; a.R = 0; hash.set(k, a); } a.push(o); a.R = max(a.R, o.length < 4 ? o[2] : hypot(o[3], o[4])); };
const uzakta = (L, i, j, x, z, r) => { const m = L.R + r + 0.01, a = i * CELL, b = j * CELL; return x < a - m || x > a + CELL + m || z < b - m || z > b + CELL + m; };
const WALLS = [];
// Kamera ile savaşçı arasına giren evlerin doğru üstündeki ilk noktası (0..1); çit ve kazıklar sayılmaz
let thick; export function sight(x0, y0, z0, x1, y1, z1) {
  thick ||= WALLS.filter((q) => q[4] > 1); let best = 1; const e = 0.3;
  for (const [cx, cz, , w, d, c, s] of thick) {
    const ax = x0 - cx, az = z0 - cz, bx = x1 - x0, bz = z1 - z0, u = ax * c - az * s, v = ax * s + az * c, du = bx * c - bz * s, dv = bx * s + bz * c; let a = 0, b = best;
    for (const [p, q, h] of [[u, du, w + e], [v, dv, d + e]]) { if (abs(q) < 1e-6) { if (abs(p) > h) a = 2; continue; } const m = (-h - p) / q, n = (h - p) / q; a = max(a, min(m, n)); b = min(b, max(m, n)); }
    if (a > 0 && a < b && y0 + (y1 - y0) * a < H(cx, cz) + 4.4) best = a;
  }
  return best;
}
export const solid = (x, z, r) => put(x, z, [x, z, r]);
// Sonradan açılıp kapanabilen engel: ilk değer (x) çok uzağa yazılınca engel kalkar
export const engel = (x, z, r) => { const q = [x, z, r]; put(x, z, q); return q; };
// Oyuncunun evi: orta nokta, yarı en, yarı boy, döşeme yüksekliği (ev.js)
export const QKAMP = [-116, -70]; // Quill'in Kurt Tepeleri'ndeki kampı
export const EV = V ? [900, 910, 1, 1, 0.86] : [-22, 14, 4.6, 3.4, 0.86], evde = (x, z) => abs(x - EV[0]) < EV[2] && abs(z - EV[1]) < EV[3];
// Duvar: yönlü dikdörtgen. Evler, çitler, köprü korkulukları gerçek biçimiyle çarpar. a: modelin dönüşü, w ve d: yarı en ve boy
export function wall(x, z, w, d, a = 0) { const n = max(1, Math.ceil(w / 4)); for (let i = 0; i < n; i++) { const o = (2 * i + 1 - n) * w / n; const q = [x + cos(a) * o, z - sin(a) * o, 0, w / n, d, cos(a), sin(a)]; put(q[0], q[1], q); WALLS.push(q); } }
const walls = (x, z, a, s, L) => { for (const [u, v, w, d] of L) wall(x + (u * cos(a) + v * sin(a)) * s, z + (v * cos(a) - u * sin(a)) * s, w * s, d * s, a); };
// Noktanın engelden dışarı itilmesi gereken yön ve miktar
const psh = [0, 0]; function push(s, px, pz, r) {
  const dx = px - s[0], dz = pz - s[1]; if (s.length < 4) { const m = s[2] + r, q = dx * dx + dz * dz; if (q >= m * m) return false; const d = sqrt(q); if (d < 1e-4) { psh[0] = m; psh[1] = 0; } else { psh[0] = dx / d * (m - d); psh[1] = dz / d * (m - d); } return true; }
  const c = s[5], n = s[6], u = dx * c - dz * n, v = dx * n + dz * c, w = s[3], d = s[4], au = abs(u), av = abs(v); if (au >= w + r || av >= d + r) return false; let pu = 0, pv = 0;
  if (au <= w && av <= d) { if (w - au < d - av) pu = (u < 0 ? -1 : 1) * (w - au + r); else pv = (v < 0 ? -1 : 1) * (d - av + r); }
  else { const eu = max(0, au - w), ev = max(0, av - d), l = hypot(eu, ev); if (l >= r) return false; pu = (u < 0 ? -1 : 1) * eu / l * (r - l); pv = (v < 0 ? -1 : 1) * ev / l * (r - l); }
  psh[0] = pu * c + pv * n; psh[1] = -pu * n + pv * c; return true;
}
export function collide(p, r) {
  const ci = floor(p.x / CELL), cj = floor(p.z / CELL);
  for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { const L = hash.get(hk(i, j) | 0); if (!L || uzakta(L, i, j, p.x, p.z, r)) continue; for (let q = 0; q < L.length; q++) if (push(L[q], p.x, p.z, r)) { p.x += psh[0]; p.z += psh[1]; } }
  if (r < 2 && guvenli(p.x, p.z)) return;
  for (let i = 0; i < 3; i++) { const d = sdf(p.x, p.z) + r * 0.5; if (d <= 0) break; const e = 0.25, gx = sdf(p.x + e, p.z) - sdf(p.x - e, p.z), gz = sdf(p.x, p.z + e) - sdf(p.x, p.z - e), l = hypot(gx, gz) || 1; p.x -= gx / l * min(d, 1.5); p.z -= gz / l * min(d, 1.5); }
}
export function blocked(x, z, r = 0.5) {
  if (!(r < 1.5 && guvenli(x, z)) && sdf(x, z) > -r) return true; const ci = floor(x / CELL), cj = floor(z / CELL);
  for (let j = cj - 1; j <= cj + 1; j++) for (let i = ci - 1; i <= ci + 1; i++) { const L = hash.get(hk(i, j) | 0); if (!L || uzakta(L, i, j, x, z, r)) continue; for (let q = 0; q < L.length; q++) if (push(L[q], x, z, r)) return true; } return false;
}

// ---------- Yol bulma: hedeften yayılan mesafe haritası ----------
// Hücreler arasındaki duvarlar: ızgara 3 m olduğu için ince çit ve ev duvarı ayrıca işaretlenir
function fences() {
  const E = new Uint16Array(PN * PN); for (const s of WALLS) { const R = s[3] + s[4] + 2.2, i0 = max(1, floor((s[0] - R - O) / PC)), i1 = min(PN - 2, floor((s[0] + R - O) / PC)), j0 = max(1, floor((s[1] - R - O) / PC)), j1 = min(PN - 2, floor((s[1] + R - O) / PC));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { if (!a && !b) continue; const x = O + (i + 0.5) * PC, z = O + (j + 0.5) * PC; for (let q = 0; q <= 8; q++) if (push(s, x + a * PC * q / 8, z + b * PC * q / 8, 0.3)) { E[j * PN + i] |= 1 << ((b + 1) * 3 + a + 1); break; } } } return E;
}
// Haritada dokunulan yere en yakın, yürüyerek varılabilen nokta; yoksa null
export function walkTo(x, z, px, pz) {
  for (let r = 0; r <= 26; r += 2) for (let i = 0, n = r ? 10 : 1; i < n; i++) { const a = i / n * 6.283 + r, X = x + cos(a) * r, Z = z + sin(a) * r; if (sdf(X, Z) > -1 || blocked(X, Z, 0.7) || (H(X, Z) < -0.35 && !onBridge(X, Z))) continue; route(X, Z, px, pz); if (field[max(0, min(PN - 1, floor((pz - O) / PC))) * PN + max(0, min(PN - 1, floor((px - O) / PC)))] < 1e9) return [X, Z]; if (r > 8) return null; }
  return null;
}
// Haritada gösterilen yürüyüş yolu: mesafe haritasında hedefe doğru inen hücreler, yumuşatılmış
export function trace(tx, tz, x, z) {
  route(tx, tz, x, z); const c = (v) => max(0, min(PN - 1, floor((v - O) / PC))), P = [[x, z]]; let i = c(x), j = c(z);
  for (let n = 0; n < 900 && field[j * PN + i] > 0; n++) { let b = field[j * PN + i], bi = i, bj = j; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const f = field[(j + v) * PN + i + u]; if (f < b) { b = f; bi = i + u; bj = j + v; } } if (bi === i && bj === j) break; i = bi; j = bj; P.push([O + (i + 0.5) * PC, O + (j + 0.5) * PC]); }
  P.push([tx, tz]); return P.map((p, k) => (k && k < P.length - 1 ? [0, 1].map((a) => (P[k - 1][a] + 2 * p[a] + P[k + 1][a]) / 4) : p));
}
const PC = 3, PN = N / PC; let field = null, fKey = -1;
// Son dört hedefin mesafe haritası saklanır: görev oku bir yeri, otomatik yürüyüş başka yeri sorarken harita her seferinde baştan yayılmaz
const HRT = [], anahtar = (x, z) => (floor(tut(x)) * 1000 + floor(tut(z))) * 2 + (G.sealed ? 1 : 0), tut = (v) => v / PC + 300, hucre = (v) => max(0, min(PN - 1, floor((v - O) / PC)));
// Kova kuyruğu: kovalar her aramada yeniden kullanılır. En pahalı adım 24 olduğu için 32 kova döner, sıra ilk giren ilk çıkardır
const KOVA = Array.from({ length: 32 }, () => []), KS = new Int32Array(32);
function yay(k0) {
  const w = route.w, e = route.e; KS.fill(0); field[k0] = 0; KOVA[0][0] = k0; KS[0] = 1;
  for (let c = 0, bos = 0; bos < 32; c++) {
    const B = KOVA[c & 31], n0 = KS[c & 31]; if (!n0) { bos++; continue; } bos = 0;
    for (let q = 0; q < n0; q++) {
      const k = B[q]; if (field[k] < c) continue; const i = k % PN, j = (k / PN) | 0, ek = e[k];
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
        const I = i + a, J = j + b; if ((!a && !b) || I < 0 || J < 0 || I >= PN || J >= PN) continue; const n = J * PN + I, u = w[n]; if (!u || ek >> ((b + 1) * 3 + a + 1) & 1 || (a && b && (!w[j * PN + I] || !w[J * PN + i]))) continue;
        const f = c + u * (a && b ? 3 : 2); if (f < field[n]) { field[n] = f; const m = f & 31; KOVA[m][KS[m]++] = n; }
      }
    }
    KS[c & 31] = 0;
  }
}
// Dar yerlerde kaba ızgara yetmez: çevredeki 20 metre 0,6 metrelik karelerle aranır, en ucuz çıkışa giden yol izlenir
let loc = null;
const YR = 16, YN = 2 * YR + 1, YD = new Float32Array(YN * YN), YF = new Int16Array(YN * YN), YS = new Uint8Array(YN * YN);
function near(tx, tz, x, z, duz) {
  const R = YR, n = YN, s = 0.6, D = YD.fill(1e9), from = YF.fill(-1), st = YS.fill(0); let best = -1, bc = 1e9; D[R * n + R] = 0; KS.fill(0); KOVA[0][0] = R * n + R; KS[0] = 1;
  for (let c = 0, bos = 0; bos < 32 && c < bc; c++) {
    const B = KOVA[c & 31], n0 = KS[c & 31]; if (!n0) { bos++; continue; } bos = 0;
    for (let y = 0; y < n0; y++) {
      const k = B[y]; if (D[k] < c) continue; const i = k % n, j = (k / n) | 0, X = x + (i - R) * s, Z = z + (j - R) * s, end = hypot(X - tx, Z - tz) < 0.7;
      if (end || i < 2 || j < 2 || i > n - 3 || j > n - 3) { const f = end ? 0 : duz ? hypot(X - tx, Z - tz) * 3.4 : field[hucre(Z) * PN + hucre(X)] * 1.67; if (c + f < bc) { bc = c + f; best = k; } }
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
        const I = i + a, J = j + b, q = J * n + I; if ((!a && !b) || I < 0 || J < 0 || I >= n || J >= n) continue; if (!st[q]) { const U = x + (I - R) * s, V = z + (J - R) * s; st[q] = blocked(U, V, 0.42) ? 1 : blocked(U, V, 0.8) ? 3 : 2; }
        if (st[q] < 2 || (a && b && (st[j * n + I] === 1 || st[J * n + i] === 1))) continue; const f = c + (st[q] === 3 ? 2 : 1) * (a && b ? 3 : 2); if (f < D[q]) { D[q] = f; from[q] = k; const m = f & 31; KOVA[m][KS[m]++] = q; }
      }
    }
    KS[c & 31] = 0;
  }
  if (best < 0) return null; const P = []; for (let k = best; k >= 0; k = from[k]) P.push([x + (k % n - R) * s, z + (((k / n) | 0) - R) * s]); return P.reverse();
}
// Yakındaki hareketli bir hedefe engelleri dolaşan yol: bütün haritayı değil yalnız çevredeki 20 metreyi tarar
export const yakinYol = (tx, tz, x, z) => near(tx, tz, x, z, 1);
// (x, z) noktasından (X, Z) noktasına engelsiz görülüyor mu
export function acikYol(x, z, X, Z, r) { const l = hypot(X - x, Z - z); for (let q = 0.4; q <= l; q += 0.4) if (blocked(x + (X - x) * q / l, z + (Z - z) * q / l, r)) return false; return true; }
function dar(x, z) {
  if (loc?.key !== fKey) return null; const p = loc.p, e = p[p.length - 1]; if (hypot(e[0] - x, e[1] - z) < 1) return (loc = null); let m = -1, bd = 1.6; for (let q = loc.i; q < p.length; q++) { const d = hypot(p[q][0] - x, p[q][1] - z); if (d < bd) { bd = d; m = q; } }
  if (m < 0) return (loc = null); loc.i = m; let w = min(p.length - 1, m + 1); for (let q = w + 1; q < p.length && q < m + 9 && acikYol(x, z, p[q][0], p[q][1], 0.5); q++) w = q; return p[w];
}
// Çevredeki hücreler, hedefe yakınlık sırasıyla
const CF = new Float64Array(49), CX = new Float64Array(49), CZ = new Float64Array(49);
// Hedefe yürünecek yolun uzunluğu (metre): yol haritası bu hedef için hazırsa onu izler, değilse kuş uçuşu verir
export function yolBoyu(tx, tz, x, z) {
  const duz = hypot(tx - x, tz - z), c = (v) => max(0, min(PN - 1, floor((v - O) / PC))); if (duz < 8 || fKey !== anahtar(tx, tz)) return duz;
  let i = c(x), j = c(z), m = 0; for (let q = 0; q < PN * 6; q++) { let f = field[j * PN + i], a = 0, b = 0; if (f >= 1e9) return duz; if (!f) break; for (let v = -1; v <= 1; v++) for (let u = -1; u <= 1; u++) { const I = i + u, J = j + v; if (I >= 0 && J >= 0 && I < PN && J < PN && field[J * PN + I] < f) { f = field[J * PN + I]; a = u; b = v; } } if (!a && !b) return duz; m += a && b ? 1.414 : 1; i += a; j += b; }
  return max(duz, m * PC * 0.96);
}
export function route(tx, tz, x, z) {
  const key = anahtar(tx, tz), id = (a, b) => hucre(b) * PN + hucre(a);
  if (key !== fKey) { fKey = key; const h = HRT.findIndex((q) => q.k === key), y = h >= 0 ? HRT.splice(h, 1)[0] : HRT.length < 4 ? { k: -1, f: new Float32Array(PN * PN) } : HRT.pop(); HRT.unshift(y); field = y.f; if (y.k !== key) {
    y.k = key; field.fill(1e9); route.e ||= fences(); if (!route.w || route.s !== G.sealed) { route.s = G.sealed; const first = !route.b; route.b ||= new Uint8Array(PN * PN); if (first) for (let j = 0; j < PN; j++) for (let i = 0; i < PN; i++) { const X = O + (i + 0.5) * PC, Z = O + (j + 0.5) * PC, d = sdf(X, Z); route.b[j * PN + i] = d > -0.1 || BRIDGES.some((q) => abs(X - q[0]) < 10.5 && abs(Z - q[1]) > 1.51 && abs(Z - q[1]) < 3.4) ? 0 : blocked(X, Z, 0.9) ? 8 : roadDist(X, Z) < 3 ? 2 : bil(ridD, M2, C2, X, Z) < 3 || d > -1.2 ? 6 : 3; } route.w = route.b.slice(); if (G.sealed) for (let j = 0; j < PN; j++) for (let i = 0; i < PN; i++) if (abs(hypot(O + (i + 0.5) * PC - ARENA[0], O + (j + 0.5) * PC - ARENA[1]) - ARENA[2]) < 2.3) route.w[j * PN + i] = 0; }
    // Kova kuyruklu Dijkstra (yay); yollar daha ucuz olduğu için patikaları izler
    yay(id(tx, tz));
  } }
  // Köprüye yandan değil başından girilir
  const br = BRIDGES.find((q) => abs(x - q[0]) < 13 && abs(z - q[1]) < 5); let k = id(x, z), i = k % PN, j = (k / PN) | 0; const side = br && (x < br[0] ? -1 : 1);
  if (br && abs(x - br[0]) < 10 && abs(z - br[1]) > 1.9) return [br[0] + side * 11.5, z + (z < br[1] ? -0.4 : 0.4)];
  // Görüş hattı açık olan hücrelerden hedefe en yakını seçilir; böylece köşeler ve çitler dolaşılır
  const f0 = field[k]; let n = 0;
  for (let v = -3; v <= 3; v++) for (let u = -3; u <= 3; u++) { const I = i + u, J = j + v; if (I < 0 || J < 0 || I >= PN || J >= PN) continue; const f = field[J * PN + I]; if (f < f0 && f < 1e9) { let q = n++; for (; q > 0 && CF[q - 1] > f; q--) { CF[q] = CF[q - 1]; CX[q] = CX[q - 1]; CZ[q] = CZ[q - 1]; } CF[q] = f; CX[q] = O + (I + 0.5) * PC; CZ[q] = O + (J + 0.5) * PC; } }
  let W = !br && dar(x, z), m = -1; if (W) return W; for (let q = 0; q < n && m < 0; q++) if (acikYol(x, z, CX[q], CZ[q], 0.5)) m = q; if (m < 0 && !br) { const p = near(tx, tz, x, z); if (p?.length > 2) { loc = { key: fKey, p, i: 0 }; if ((W = dar(x, z))) return W; } }
  for (let q = 0; q < n && m < 0; q++) if (acikYol(x, z, CX[q], CZ[q], 0.3)) m = q; let X = tx, Z = tz; if (m >= 0) { X = CX[m]; Z = CZ[m]; } else { const cx = O + (i + 0.5) * PC, cz = O + (j + 0.5) * PC; if (f0 < 1e9 && hypot(cx - x, cz - z) > 0.6) { X = cx; Z = cz; } else if (n) { X = CX[0]; Z = CZ[0]; } }
  if (br && abs(X - br[0]) < 10.4 && abs(Z - br[1]) < 1.6) return abs(x - br[0]) > 9 && abs(z - br[1]) > 0.8 ? [br[0] + side * 10.8, br[1]] : [X, br[1]];
  return [X, Z];
}

// ---------- Dokular ----------
export const map = document.createElement('canvas');
function textures() {
  const n = N, h16 = new Uint16Array(n * n * 4), col = new Uint8Array(n * n * 4), wt4 = new Uint8Array(n * n * 4), h = T.DataUtils.toHalfFloat, one = h(1);
  const Z = ZONES.map((q) => q.g.map((c) => { const v = parseInt(c.slice(1), 16), R = v >> 16, G = (v >> 8) & 255, B = v & 255, l = R * 0.3 + G * 0.59 + B * 0.11, gr = sat((G - max(R, B)) / 40); return [mix(R, l, 0.2 * gr) * (1 + 0.05 * gr), mix(G, l, 0.2 * gr) * (1 - 0.05 * gr), mix(B, l, 0.12 * gr)]; })); map.width = map.height = n; const mx = map.getContext('2d'), im = mx.createImageData(n, n), md = im.data;
  // Zemin dokusunun payları: orman tabanı, bölgeye özgü katman (kar, kül, güz yaprağı), kum, kaya
  const snowI = ZONES.findIndex((q) => q.id === 'buz'), zi = (id) => ZONES.findIndex((q) => q.id === id), OR = (V ? [['sazlik', 0.95], ['fener', 0.3], ['asili', 0.2], ['kiyi', 0.3]] : [['orman', 0.35], ['kurt', 0.45], ['mantar', 0.6], ['orumcek', 0.95], ['bog', 0.9], ['tapinak', 0.35], ['goblin', 0.25]]).map(([k, v]) => [zi(k), v]), OZ = V ? [zi('cam'), zi('fener'), zi('fener'), zi('fener')] : [snowI, zi('kul'), zi('mezar'), zi('yarik')], KY = zi(V ? 'fener' : 'kaya'), GB = zi(V ? 'cayir' : 'goblin'), YOK = V ? 0 : 1;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = O + i, z = O + j, k = (j * n + i) * 4, y = HF[j * HN + i], w = weights(x, z), nn = noise(x * 1.3, z * 1.3), m = sat(0.5 + nn * 0.7 + noise(x * 0.3 + 9, z * 0.3) * 0.35); let r = 0, g = 0, b = 0, gd = 0, fd = 0;
    for (let q = 0; q < Z.length; q++) { const v = w[q]; if (!v) continue; const [p, s] = Z[q]; r += v * mix(p[0], s[0], m); g += v * mix(p[1], s[1], m); b += v * mix(p[2], s[2], m); gd += v * ZONES[q].d; fd += v * ZONES[q].f; }
    const sl = min(1, hypot(HF[j * HN + min(n, i + 1)] - y, HF[min(n, j + 1) * HN + i] - y)), rock = ss(sl, 0.38, 0.72) * 0.85, sand = 1 - ss(y, -0.25, 0.42);
    const to = (R, Gr, Bl, v) => { r = mix(r, R, v); g = mix(g, Gr, v); b = mix(b, Bl, v); }; to(196, 176, 122, sand * 0.9 * (YOK ? 1 - w[snowI] : 1 - w[OZ[0]])); to(134, 130, 124, rock); if (!V && y > 7 && z < 0) to(226, 234, 244, ss(y, 7, 11) * 0.9);
    const rd = roadDist(x, z), vil = hypot(x, z) - 7; let path = ss(min(rd - 1.5, vil * 0.6) + nn * 0.7, 1.5, -0.7); if (hypot(x - ARENA[0], z - ARENA[1]) < 15) path = max(path, 0.55 + nn * 0.4); if (!V) { const a = abs(x - EV[0]) - 4.2, b = abs(z - EV[1] - 0.4) - 3.6; path = max(path, a < 0.6 && b < 0.6 ? 1 : 0, ss(hypot(x - EV[0], (z - 19) * 0.7) + nn * 0.8, 2.6, 1.2) * 0.9); }
    const kk = 1 - 0.1 * nn; col[k] = min(255, r * kk); col[k + 1] = min(255, g * kk); col[k + 2] = min(255, b * kk); col[k + 3] = path * 255;
    const ok = ss(hypot(x - ARENA[0], z - ARENA[1]), 13, 16) * sat(1.12 - path * 1.7 + noise(x * 2.3, z * 2.3) * 0.35) * (1 - rock) * (1 - ss(sand, 0.2, 0.7)); h16[k] = h(y); h16[k + 1] = h(ok * gd * (0.75 + nn * 0.4)); h16[k + 2] = h(ok * fd * (ss(noise(x * 0.7 + 3, z * 0.7), 0, 0.5) * 0.55 + ss(noise(x * 1.9 + 11, z * 2.1), 0.15, 0.55) * 0.75)); h16[k + 3] = one;
    const n2 = noise(x * 0.42 + 40, z * 0.42 - 17), sp = sat(1.25 * (V ? w[OZ[0]] + w[OZ[1]] : OZ.reduce((a, i) => a + w[i], 0))); let om = 0; for (const [i, v] of OR) om += w[i] * v; wt4[k] = 255 * sat(om * 1.15 + n2 * 0.75 * (om > 0.05 ? 1 : 0)); wt4[k + 1] = 255 * sat(sp * (w[OZ[2]] > 0.3 ? (V ? 0.6 : 0.75) + n2 * 0.9 : 1.1)); wt4[k + 2] = 255 * sat(Math.max(sand * (YOK ? 1 - w[snowI] : 1), w[GB] * (0.42 + n2 * 0.8))); wt4[k + 3] = 255 * sat(Math.max(rock, w[KY] * ((V ? 0.25 : 0.4) + n2 * 0.9)));
    const li = 1 + sat(0.5 + (y - HF[j * HN + max(0, i - 1)] + y - HF[max(0, j - 1) * HN + i]) * 0.6) * 0.5 - 0.3, wt = y < -0.5; md[k] = wt ? 62 - y * -6 : mix(r, 214, path * 0.7) * li; md[k + 1] = wt ? 140 + y * 14 : mix(g, 182, path * 0.7) * li; md[k + 2] = wt ? 172 + y * 10 : mix(b, 128, path * 0.7) * li; md[k + 3] = 255; if (V && wt && (bosluk(x, z) > 0.5 || isle(x, z) < 50)) { md[k] = 206 + nn * 14; md[k + 1] = 218 + nn * 12; md[k + 2] = 236; }
  }
  mx.putImageData(im, 0, 0);
  const hTex = new T.DataTexture(h16, n, n, T.RGBAFormat, T.HalfFloatType), cTex = new T.DataTexture(col, n, n, T.RGBAFormat), wTex = new T.DataTexture(wt4, n, n, T.RGBAFormat); for (const t of [hTex, cTex, wTex]) { t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; }
  // Fırça dokusu: r geniş leke, g ince çim vuruşu, b taş
  const s = 256, d = new Uint8Array(s * s * 4), L = (f, p) => { const G2 = Array.from({ length: f * f }, rnd); return (i, j) => { const a = i / s * f, b = j / s * f, x0 = a | 0, y0 = b | 0, u = ss(a - x0, 0, 1), v = ss(b - y0, 0, 1), q = (c, e) => G2[((e + f) % f) * f + (c % f)]; return mix(mix(q(x0, y0), q(x0 + 1, y0), u), mix(q(x0, y0 + 1), q(x0 + 1, y0 + 1), u), v) * p; }; };
  const a1 = L(8, 0.5), a2 = L(16, 0.3), a3 = L(32, 0.2), b1 = L(64, 0.5), b2 = L(128, 0.5), c1 = L(12, 0.5), c2 = L(48, 0.5); for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const k = (j * s + i) * 4; d[k] = 255 * (a1(i, j) + a2(i, j) + a3(i, j)); d[k + 1] = 255 * (b1(i, (j * 0.5 | 0)) + b2(i, j)); d[k + 2] = 255 * (0.03 + c1(i, j) + c2(i, j)); d[k + 3] = 255; }
  const dt = new T.DataTexture(d, s, s, T.RGBAFormat); dt.wrapS = dt.wrapT = T.RepeatWrapping; dt.magFilter = T.LinearFilter; dt.minFilter = T.LinearMipmapLinearFilter; dt.generateMipmaps = true; dt.anisotropy = 1; dt.needsUpdate = true; uni.detail.value = dt;
  return { hTex, cTex, wTex, dt, O, N, col, h16 };
}

const DAPPLE = `vec2 q=vW*.16+vec2(uT*.03,uT*.02);q+=vec2(sin(q.y*1.7),cos(q.x*1.4))*.7;float dp=smoothstep(-.1,.8,sin(q.x)*sin(q.y)+.5*sin(q.x*2.3+1.)*sin(q.y*2.1));`;
// Cam Kıyı: kumun arasındaki cam yüzeyler göğü yansıtır, eğime göre renk değiştirir ve kırıntılar ışıldar
const CAMZ = V ? `if(vW.x>60.&&vW.y>-10.&&ww.g>.15){vec4 e1=texture2D(uD,vW*.052),e2=texture2D(uD,vW*.17+.4);vec3 V2=normalize(vViewPosition);float ed=e1.r+(e2.r-.5)*.16,al2=smoothstep(.25,.6,ww.g)*(1.-pa),gp=smoothstep(.485,.515,ed)*al2;if(al2>.01){
// Kum altına uzanan cam: derinde iki kat iç kırık, yüzeyde gök, kenarda ince ışık çizgisi
vec2 pn=relG(${L.kar}.,vW*.12,gx*.12,gy*.12)*.1;vec3 gn3=normalize((viewMatrix*vec4(vG+vec3(pn.x,0.,pn.y),0.)).xyz),wv=(vec4(V2,0.)*viewMatrix).xyz;float nv=max(dot(gn3,V2),0.),fr=pow(1.-nv,3.);vec2 kay=wv.xz/max(wv.y,.25);
float k1=texture2D(uD,vW*.09-kay*.05).b,k2=texture2D(uD,vW*.21-kay*.16+.3).r,ck=1.-smoothstep(0.,.022,abs(texture2D(uD,vW*.075-kay*.02+.7).r-.5)),ck2=1.-smoothstep(0.,.016,abs(texture2D(uD,vW*.16-kay*.09+.2).r-.52)),de=smoothstep(.485,.62,ed);
vec3 cm=mix(vec3(.17,.36,.34),vec3(.02,.105,.135),de)*(.6+.8*k2)+vec3(.05,.13,.13)*k1*(1.-de*.5);cm+=(ck*.13+ck2*.07)*vec3(.5,.85,.85);vec3 iz=.5+.5*cos(6.283*(nv*1.6+e2.r*.7+vec3(0.,.33,.67)));cm+=iz*fr*.16;cm*=mix(vec3(1.),vec3(.18,.24,.42),uN);
vec3 sk2=mix(vec3(.55,.68,.76),vec3(.05,.08,.16),uN);cm=mix(cm,sk2,.06+fr*.6);
\n#if NUM_DIR_LIGHTS > 0\nfloat s2=max(dot(gn3,normalize(directionalLights[0].direction+V2)),0.);cm+=directionalLights[0].color*(pow(s2,420.)*1.6+pow(s2,50.)*.09);\n#endif\noutgoingLight=mix(outgoingLight*(1.-smoothstep(.40,.49,ed)*al2*.35),cm,gp);outgoingLight+=smoothstep(.009,.0,abs(ed-.497))*al2*vec3(.17,.25,.25)*(1.-uN*.7);if(gp>.6)yansi=-1.;
vec2 pc2=floor(vW*5.),po=fract(vW*5.)-.5;float ph=fract(sin(dot(pc2,vec2(12.99,78.23)))*43758.5);outgoingLight+=step(.955,ph)*smoothstep(.09,.0,length(po-(vec2(fract(ph*91.),fract(ph*57.))-.5)*.6))*pow(.5+.5*sin(uT*1.7+ph*400.),12.)*al2*vec3(1.3,1.6,1.7)*(1.-uN*.4);}}\n` : '';
function ground(scene, maps, W) {
  const st = 1.5, CH = 30, n = CH / st;
  // Zeminin parçalı gölgelendiricisi: kar, meydan döşemesi, mühür halkası ve lav yalnız gereken kareye ve mevsime derlenir. oz: karede özel zemin var, kr: kar
  const mal = (oz, kr) => { const m = new T.MeshLambertMaterial({ color: '#ffffff' }); m.defines = { ...(oz ? { OZEL: 1 } : {}), ...(kr ? { KAR: 1 } : {}) };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uT: uni.t, uC: { value: maps.cTex }, uW: { value: maps.wTex }, uD: uni.detail, uA: tex, uB: nor, uKb: kab, uN: uni.nt, uWt: uni.wet, uL: uni.lmap, uMv: uni.mv, uH: { value: maps.hTex }, uGk: cimen, uYg: uni.yg }); s.vertexShader = 'varying vec2 vW;varying float vY;varying vec3 vG;varying vec2 vBk;uniform float uT;\n' + KARG + CLOUD + '\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position.xz;vY=position.y;vG=normal;vBk=vec2(cloud(vW,uT),karAt(vW));'); // yavaş değişen bulut ve kar payı köşede bulunur
    s.fragmentShader = '#define YANSI\nuniform float uT,uN,uWt;uniform sampler2D uC,uW,uD,uL,uH,uYg;uniform float uGk;varying vec2 vW;varying float vY;varying vec3 vG;varying vec2 vBk;\n' + TAS + GLSL + KARG + CLOUD + '\n' + s.fragmentShader.replace('#include <color_fragment>', `
      float yansi = 1.; vec2 mu = (vW - ${O.toFixed(1)} + .5) / ${N.toFixed(1)}; vec4 cc = texture2D(uC, mu), ww = texture2D(uW, mu), yg = texture2D(uYg, mu); vec2 yr = (yg.ba * 2. - 1.) * .9; float tsy = 0.; vec3 b = cc.rgb * cc.rgb; vec4 d1 = texture2D(uD, vW * .045), d2 = texture2D(uD, vW * .19);
      // Çimen her yerde tabandır; üstüne en ağır basan ikinci yüzey ve patika, doku yüksekliğine göre karışarak gelir
      // Kar iyice örttüyse alttaki yüzeyler hiç okunmaz
      vec2 gx = dFdx(vW) * .82, gy = dFdy(vW) * .82; 
#ifdef KAR
      float kk = vBk.y;
#else
      const float kk = 0.;
#endif
      float ke = kk * 1.5 - .12 - (1. - d1.r) * .62 - d2.b * .16 - smoothstep(.1, .34, 1. - vG.y) * .8; bool ort = ke > .22 && cc.a < .02 && vY > -.44, yol = cc.a + (d2.r - .5) * .55 > .94 && yg.g > .1 && !ort; // yol tamamen örttüyse alttaki çimen ve ikinci yüzey hiç okunmaz
      vec4 g0 = ort || yol ? vec4(.5) : layG(${L.cim}., vW * ${SCALE[L.cim]}, gx * ${SCALE[L.cim]}, gy * ${SCALE[L.cim]}); vec3 gr = b * (.64 + d1.r * .62) * mix(g0.rgb, g0.rgb * g0.rgb, .7); { float my = smoothstep(.42, .62, d1.b * .6 + texture2D(uD, vW * .021 + .4).g * .5); gr *= mix(vec3(.86, 1.02, .9), vec3(1.16, 1.12, .78), my); } gr = mix(gr, gr * vec3(1.18, 1.1, .72), smoothstep(.5, .75, d1.g + d2.r - .5) * .6 * smoothstep(.02, .2, b.g - b.b));
      float rk = max(ww.a, smoothstep(.075, .17, 1. - vG.y + (d2.r - .5) * .06)), al = ${L.orman}., aw = ww.r, sc = ${SCALE[L.orman]}; vec3 av = vec3(.21, .15, .05); vec2 au = vW, ax = gx, ay = gy; vec2 yd = vec2(dFdx(vY), dFdy(vY)); vec3 an = abs(vG);
      if (ww.g > aw) { aw = ww.g; if (${V ? 'vW.x > 60.' : 'vW.x < -20.'}) { al = ${L.kar}.; sc = ${SCALE[L.kar]}; av = ${V ? 'vec3(.62, .74, .74)' : 'vec3(.84, .93, 1.08)'}; } else if (${V ? 'vW.x < -20.' : 'vW.y > 95. || vW.y < -100.'}) { al = ${L.kul}.; sc = ${SCALE[L.kul]}; av = vec3(.13, .105, .1); } else { al = ${L.yaprak}.; sc = ${SCALE[L.yaprak]}; av = vec3(.27, .16, .055); } }
      if (ww.b > aw) { aw = ww.b; al = ${L.kum}.; sc = ${SCALE[L.kum]}; av = vec3(.36, .27, .16); } if (rk > aw) { aw = rk; al = ${L.kaya}.; sc = ${SCALE[L.kaya]}; av = vec3(.23, .21, .19); if (vG.y < .8) { if (an.x > an.z) { au = vec2(vW.y, -vY); ax = vec2(ax.y, -yd.x); ay = vec2(ay.y, -yd.y); } else { au = vec2(vW.x, -vY); ax.y = -yd.x; ay.y = -yd.y; } } }
      vec4 g1 = aw > .13 && !ort && !yol ? layG(al, au * sc, ax * sc, ay * sc) : vec4(.5); float wa = smoothstep(.34, .66, aw + (g1.a - g0.a) * .3 + (d2.r - .5) * .12); gr = mix(gr, mix(av, b, al == ${L.kar}. ? .5 : .34) * (al == ${L.kar}. ? mix(vec3(.94), g1.rgb, .5) : g1.rgb) * (.74 + d1.r * .52), wa);
      float pw = cc.a + (d2.r - .5) * .55, sq = length(vW - vec2(1., -.4)) + (d1.r - .5) * 5.; 
#ifdef OZEL
      float ard = length(vW - vec2(${ARENA[0].toFixed(1)}, ${ARENA[1].toFixed(1)})); pw = max(pw, smoothstep(16., 13.6, ard + (d1.r - .5) * 5.) * .9); bool cob = sq < 9.6 || ard < 17.;
#else
      const bool cob = false;
#endif
      ${YOL} vec2 vp = vW;
#ifdef OZEL
      if (uKb > 2.5 && cob && pw > .2 && !ort) { vec3 bw = (vec4(normalize(vViewPosition), 0.) * viewMatrix).xyz; vec2 by = bw.xz / max(bw.y, .3) * .075; for (int i = 0; i < 3; i++) vp = vW + by * (layG(${L.arnavut}., vp * ${SCALE[L.toprak]}, gx * ${SCALE[L.toprak]}, gy * ${SCALE[L.toprak]}).a - .62); }
#endif
      vec4 g2 = pw > .2 && !ort ? layG(cob ? ${L.arnavut}. : ${L.toprak}., vp * ${SCALE[L.toprak]}, gx * ${SCALE[L.toprak]}, gy * ${SCALE[L.toprak]}) : vec4(.5);
      vec2 gn = vec2(0.); bool kb = uKb > .5;
      float pa = cob ? smoothstep(.36, .62, pw + (g2.a - g0.a) * .28) : smoothstep(.26, .74, pw + (g2.a - g0.a) * .5), eg = pa * (1. - pa) * 4.; vec3 pc = (cob ? vec3(.285, .262, .228) : mix(vec3(.30, .222, .150), b, .1 + ww.g * .5) * mix(vec3(.82, .84, .9), vec3(1.2, 1.12, 1.), smoothstep(.3, .7, d1.g))) * g2.rgb * (.62 + d1.b * .55 + d2.r * .22);
      gr = mix(gr, dot(gr, vec3(.3, .6, .1)) * vec3(1.42, 1.04, .46), uMv.z * .55 * smoothstep(.0, .06, gr.g - gr.b)); diffuseColor.rgb = mix(gr, pc, pa) * (1. - eg * .25); float cg = kb && pa < .97 && !ort ? smoothstep(.12, .55, texture2D(uH, mu).g) * uGk * (1. - pa) : 0.; diffuseColor.rgb *= 1. - cg * mix(.42, .1, smoothstep(.3, .75, g0.a)); if (kb) { // Üç yüzeyin kabartması ayrı ayrı okunmaz: en ağır basanınki okunur, geçiş yerinde hafifler
        if (!ort) { float nl = ${L.cim}., ns = ${SCALE[L.cim]}, nw = max((1. - pa) * max(wa, 1. - wa), pa); vec2 nu = vW, nx = gx, ny = gy; if (pa > .5) { nl = cob ? ${L.arnavut}. : ${L.toprak}.; ns = ${SCALE[L.toprak]}; nu = vp; } else if (wa > .5) { nl = al; ns = sc; nu = au; nx = ax; ny = ay; } gn = relG(nl, nu * ns, nx * ns, ny * ns) * (.45 + .55 * nw); } diffuseColor.rgb *= mix(1., mix(.62, 1.14, smoothstep(.05, .6, mix(mix(g0.a, g1.a, wa), g2.a, pa))), ort ? 0. : cob ? pa * .9 + .1 : .55); }
${UST()}
      float wet = 1. - smoothstep(-.42, -.02, vY), su = uWt * smoothstep(.6, .76, d1.r * .5 + d1.b * .25 + pa * .22 + (1. - d2.b) * .16) * step(vG.y * -1., -.97); diffuseColor.rgb *= mix(1., .5, wet) * (1. - uWt * .22) * (1. - su * .45);`)
      .replace('#include <normal_fragment_maps>', 'if (kb) { gn *= (1. - su) * (1. - wet * .6); normal = normalize(normal + (viewMatrix * vec4(gn.x, 0., gn.y, 0.)).xyz * 1.15); }').replace('#include <opaque_fragment>', `${DAPPLE}\noutgoingLight*=mix(vec3(.9,.95,1.),vec3(1.14,1.1,.96),dp)*mix(mix(vec3(.62,.7,.84),vec3(.8,.85,.93),ko),vec3(1.1,1.07,1.),vBk.x);\n#if NUM_DIR_LIGHTS > 0\n{vec3 L=directionalLights[0].direction,V=normalize(vViewPosition);float sp=pow(max(dot(normal,normalize(L+V)),0.),40.);outgoingLight+=directionalLights[0].color*sp*(wet*(kb?.12:.35)+uWt*.05+su*.3+(cob?pa*g2.a*(kb?.3:.1):pa*.03)+ko*.05+smoothstep(.62,.8,min(b.r,b.b))*.12);outgoingLight+=su*(.35+.65*(1.-uN))*vec3(.045,.06,.075);if(su>.45)yansi=-1.;
\n#ifdef KAR\n${PIR}\n#endif\n}\n#endif\n#ifdef OZEL\n${CAMZ}if(${V ? 'false' : 'vW.y>95.&&ww.g>.2&&vW.x>60.'}){vec4 e1=texture2D(uD,vW*.031),e2=texture2D(uD,vW*.13+.3);float cr=1.-smoothstep(.0,.028,abs(e1.r+(e2.r-.5)*.22-.5)),hl=1.-smoothstep(.0,.12,abs(e1.r+(e2.r-.5)*.22-.5)),ms=smoothstep(.5,.62,e1.b)*smoothstep(.3,.7,ww.g)*(1.-pa)*(.75+.25*sin(uT*1.3+vW.x*.4+vW.y*.3));outgoingLight+=ms*(cr*vec3(1.9,.6,.09)+pow(cr,4.)*vec3(1.6,.95,.25)+hl*hl*vec3(.42,.075,.008));}\nif(ard<16.){vec2 ap=vW-vec2(${ARENA[0].toFixed(1)},${ARENA[1].toFixed(1)});float e=9.;for(int i=0;i<7;i++){float t=float(i)*.8976;e=min(e,abs(dot(ap,vec2(cos(t),sin(t)))-2.45));}e=ard<11.1?e:9.;e=min(e,min(abs(ard-11.2),min(abs(ard-12.),abs(ard-2.9))));float ww7=fwidth(ard)*1.2,gl=1.-smoothstep(.05,.05+ww7,e),hz=1.-smoothstep(0.,.7,e);outgoingLight=mix(outgoingLight,outgoingLight*.45,gl)+(gl*vec3(.2,.82,.44)+hz*hz*vec3(.02,.13,.06))*(.62+.38*sin(uT*1.4-ard*.5));}\n#endif\nif(uN>.01){vec3 lm=texture2D(uL,mu).rgb;float li=dot(lm,vec3(.4));vec3 lk=lm*lm*uN;lk.b*=mix(1.,.45,smoothstep(.7,1.8,lk.r/(lk.b+.0005)));if(kb&&li>.01){float te=1./${N.toFixed(1)};vec2 gd=vec2(dot(texture2D(uL,mu+vec2(te,0.)).rgb-texture2D(uL,mu-vec2(te,0.)).rgb,vec3(.4)),dot(texture2D(uL,mu+vec2(0.,te)).rgb-texture2D(uL,mu-vec2(0.,te)).rgb,vec3(.4)))/li*2.2;gd/=max(1.,length(gd));vec3 wn=normalize(vec3(gn.x*1.3,1.,gn.y*1.3)),wl=normalize(vec3(gd.x,.55,gd.y)),wv=(vec4(normalize(vViewPosition),0.)*viewMatrix).xyz;outgoingLight+=lk*(pa*.9+su*2.+wet*.5+.06)*pow(max(dot(wn,normalize(wl+wv)),0.),22.)*.9;lk*=clamp(dot(wn,wl)/wl.y,.12,2.6);}lk/=1.+dot(lk*diffuseColor.rgb,vec3(1.6));outgoingLight+=diffuseColor.rgb*lk*3.2;}\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'gnd'; return m; }, Z = {}, al = (oz, kr) => (Z[+oz + 2 * kr] ??= mal(oz, kr)), uz = (x, z, cx, cz) => hypot(max(0, abs(x - cx) - CH / 2), max(0, abs(z - cz) - CH / 2)); let kr = 1;
  W.zemin = { al, kr: () => kr, sec: (k) => { kr = k; for (const o of W.zy) o.material = al(o.userData.oz, k); } }; W.zy = []; const idx = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; idx.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
  const ix = new T.Uint16BufferAttribute(idx, 1);
  for (let cz = O; cz < O + N; cz += CH) for (let cx = O; cx < O + N; cx += CH) {
    const p = new Float32Array((n + 1) ** 2 * 3), q = new Float32Array(p.length); let k = 0;
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++, k += 3) { const x = cx + i * st, z = cz + j * st, y = terrain(x, z), a = terrain(x - 1, z) - terrain(x + 1, z), b = terrain(x, z - 1) - terrain(x, z + 1), l = hypot(a, 2, b); p[k] = x; p[k + 1] = y; p[k + 2] = z; q[k] = a / l; q[k + 1] = 2 / l; q[k + 2] = b / l; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(q, 3)); g.setIndex(ix); g.computeBoundingSphere(); const mx = cx + CH / 2, mz = cz + CH / 2, oz = uz(1, -0.4, mx, mz) < 13 || uz(ARENA[0], ARENA[1], mx, mz) < 21 || (V ? cx + CH > 60 && cz + CH > -10 : cx + CH > 60 && cz + CH > 95), o = new T.Mesh(g, al(oz, 1)); o.userData.oz = oz; W.zy.push(o); o.receiveShadow = true; o.renderOrder = 1; o.matrixAutoUpdate = false; scene.add(o); W.cells.push([o, cx + CH / 2, cz + CH / 2, 21]);
  }
  // Su: tek düzlem; derinliği yükseklik dokusundan okuyup kıyı köpüğü çizer
  const wm = new T.ShaderMaterial({
    transparent: true, uniforms: { t: uni.t, uH: { value: maps.hTex }, uD: uni.detail, uA: tex, uB: nor, uKb: kab, fc: { value: new T.Color() }, gun: uni.gun, uSn: uni.sn, uMv: uni.mv, uN: uni.nt, ff: { value: new T.Vector2(30, 60) } },
    vertexShader: 'varying vec3 p;varying float vz;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;vec4 v=viewMatrix*w;vz=-v.z;gl_Position=projectionMatrix*v;}',
    fragmentShader: `uniform float t,uN;uniform sampler2D uH,uD;uniform vec3 fc,gun,uSn;uniform vec4 uMv;uniform vec2 ff;varying vec3 p;varying float vz;
      ${GLSL}
      ${CLOUD}
      float wh(vec2 q){return texture2D(uD,q*.055+vec2(t*.011,t*.018)).r+texture2D(uD,q*.13-vec2(t*.021,-t*.012)).r*.55;}
      void main(){ float h=texture2D(uH,(p.xz-(${O.toFixed(1)})+.5)/${N.toFixed(1)}).r,d=-.5-h;if(d<-.08)discard;
      float w0=wh(p.xz);vec2 q=p.xz;vec3 V=normalize(cameraPosition-p);
      // Dalga eğimi: aynı yüzey dokusu dört ayrı boyda ve yönde kayar; kıyıya yaklaşınca küçülür
      vec2 g=rel(${L.kar}.,q*.043+vec2(t*.008,t*.013))*.9+rel(${L.kar}.,q*vec2(.11,.13)-vec2(t*.021,-t*.012))*.75+rel(${L.kum}.,q.yx*.19+vec2(-t*.03,t*.034))*.5+rel(${L.kar}.,q*.47+vec2(t*.07,-t*.05))*.42;
      g*=.62*mix(.45,1.,smoothstep(0.,1.2,d));float c=texture2D(uD,q*.25+g*.35+vec2(t*.02,0.)).r;
      vec3 n=normalize(vec3(g.x,1.,g.y)),R=reflect(-V,n);float dv=max(dot(n,V),0.),fr=.03+.97*pow(1.-dv,4.2),sh=cloud(q,t);
      // Işık dipten dönerken önce kırmızıyı, sonra yeşili yitirir
      vec3 em=exp(-max(d,0.)*vec3(1.9,.95,.62));vec3 body=mix(vec3(.003,.022,.062),vec3(.12,.46,.38),em)*mix(.6,1.12,sh);body+=vec3(.03,.13,.115)*clamp(g.y*1.8+g.x*.9+.12,0.,1.)*(1.-em.b*.5);
      float bg=smoothstep(52.,40.,length(p.xz-vec2(${V ? '-128.,62.' : '-160.,160.'}))),vd=smoothstep(${V ? '70.,62.' : '42.,34.'},${V ? `min(length(p.xz-vec2(108.,-122.)),length(p.xz-vec2(${ISLE[0].toFixed(1)},${ISLE[1].toFixed(1)}))+16.)` : `length(p.xz-vec2(${ISLE[0].toFixed(1)},${ISLE[1].toFixed(1)}))`});body=mix(body,mix(${V ? 'vec3(.135,.07,.04),vec3(.036,.02,.017)' : 'vec3(.11,.14,.045),vec3(.018,.034,.018)'},smoothstep(.1,1.4,d+w0*.3-.2))*mix(.8,1.1,sh),bg);body=mix(body,${V ? 'mix(vec3(.60,.70,.86),vec3(.93,.96,1.),smoothstep(.35,.95,w0*.75+c*.35))*mix(.8,1.1,sh)' : 'mix(vec3(.16,.07,.34),vec3(.015,.006,.05),smoothstep(0.,1.6,d+w0*.4-.2))'},vd);
      vec3 sk=mix(fc*1.15+.05,mix(vec3(.08,.25,.56),fc*vec3(.55,.62,1.),.35),clamp(R.y*1.25-.2,0.,1.));sk=mix(sk,vec3(.95),smoothstep(.56,.8,texture2D(uD,R.xz/(R.y+.35)*.35+t*.002).r)*.4*step(.02,R.y)*(1.-bg));body*=clamp(1.+dot(g,normalize(uSn.xz))*1.5+(c-.5)*.35,.45,1.7);// Gök yansıması: kamera yukarıdan baktığı için gerçek Fresnel payı yükseltilir, büyük bulutlar dalgada kırılır
      {float bu=texture2D(uD,q*.021+g*.075+vec2(t*.0035,t*.002)).r*.72+texture2D(uD,q*.055+g*.11-vec2(t*.004,0.)).r*.4;sk=mix(sk*vec3(.62,.8,1.05),fc*1.25+vec3(.12,.13,.14),smoothstep(.5,.72,bu)*.85*(1.-bg)*(1.-vd));}
      vec3 k=mix(body,sk*.82,clamp((fr*1.25+.05+.2*(1.-em.b)*(1.-bg))*(1.-bg*.2)+bg*.1*smoothstep(.0,.35,g.y+g.x*.5),0.,.9)*(1.-vd*${V ? '.8' : '0.'}));
      if(d<1.5){float cz=texture2D(uD,q*.17+g*.9+vec2(t*.03,-t*.02)).r,ca=pow(1.-abs(cz-.5)*2.,18.)+pow(1.-abs(texture2D(uD,q*.31-g*.7-vec2(t*.025,t*.03)).r-.5)*2.,18.)*.7;k+=vec3(.42,.58,.48)*ca*exp(-max(d-.05,0.)*2.6)*.3*sh*(1.-bg*.85)*smoothstep(1.5,1.2,d);}
      vec3 Ls=normalize(uSn);{ // Güneş yolu: keskin dalgacıkların tek tek yakaladığı pırıltı ve altındaki geniş ışıma
      float gb=max(dot(R,Ls),0.),gl=0.;if(gb>.6){vec2 g2=g*1.5+(rel(${L.kar}.,q*.9+vec2(t*.09,t*.05))+rel(${L.kar}.,q.yx*1.3-vec2(t*.06,t*.11)))*.34;vec3 R2=reflect(-V,normalize(vec3(g2.x,1.,g2.y)));gl=max(dot(R2,Ls),0.)*smoothstep(.6,.68,gb);}vec3 gr=mix(vec3(1.,.84,.6),vec3(.62,.76,1.),uN);float pu=smoothstep(.42,.6,texture2D(uD,q*.047+vec2(t*.012,0.)).r+.12*gb);if(pu>.01){pu*=smoothstep(.37,.46,texture2D(uD,q*.36+g*.42+vec2(t*.03,-t*.02)).r*texture2D(uD,q*.47-g*.5-vec2(t*.024,t*.03)).r);if(pu>.01)pu*=smoothstep(.5,.72,texture2D(uD,q*2.1+g).g);}k+=gr*(pow(gl,240.)*7.+pow(gl,26.)*.5+pow(gb,7.)*.1+pu*(.7+1.8*pow(gb,2.)))*sh*(1.-vd*.8)*(1.-bg*.9);}
      float e=d+(c-.5)*.3+sin(t*.9+w0*5.)*.05,kp=d<1.5||uMv.x>0.?texture2D(uD,q*.62+g*.6+t*.02).r:.5,f=smoothstep(.24,.02,e)*smoothstep(.2,.62,kp+.3-e),dl=fract(d*1.15-t*.11+w0*.6);f+=smoothstep(.1,0.,abs(dl-.5))*smoothstep(1.35,.15,d)*step(.05,d)*smoothstep(.4,.66,kp+c*.2)*.75;f*=1.-bg*.82;if(f>.004)k=mix(k,mix(vec3(.78,.86,.86)*(.55+.6*texture2D(uD,q*.9+g+t*.03).r),mix(${V ? 'vec3(.7,.45,.34),vec3(1.)' : 'vec3(.45,.55,.28),vec3(.6,.35,1.)'},vd),max(bg,vd))*mix(.75,1.,sh),clamp(f,0.,1.)*.85);
      // Kışın kıyı buz tutar: çatlaklı, kenarı parlak ince tabaka
      float bz=uMv.x<.01?0.:uMv.x*(1.-max(bg,vd))*smoothstep(.62,.5,d+(texture2D(uD,q*.07).r-.5)*1.1+(kp-.5)*.12);if(bz>.01){float cl=abs(texture2D(uD,q*.11+.3).r-.5),ct=smoothstep(.022,.0,cl);k=mix(k,mix(vec3(.24,.40,.54),vec3(.60,.70,.80),smoothstep(.3,.75,texture2D(uD,q*.23).r+kp*.3-.1))*mix(.7,1.05,sh)+ct*.16+pow(max(dot(reflect(-V,vec3(0.,1.,0.)),Ls),0.),24.)*.3,bz*.88);f=max(f,bz*.8);}
      gl_FragColor=vec4(k*gun,clamp(1.-exp(-max(d,0.)*(2.3+bg*4.))*.78+fr*.4+f*.4,0.,.985)*smoothstep(-.08,.0,d));\n#include <tonemapping_fragment>\n gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,pow(smoothstep(ff.x,ff.y,vz),1.7));\n#include <colorspace_fragment>\n}`,
  });
  const wg = new T.PlaneGeometry(130, 130); wg.rotateX(-PI / 2); W.water = new T.Mesh(wg, wm); W.water.frustumCulled = false; W.water.position.y = -0.5; W.water.renderOrder = 0; scene.add(W.water);
}

// ---------- Yapılar ----------
const WOOD = '#8b6239', WD = '#5f3f26', ST = '#8f97a1', ST2 = '#747d88', PL = '#e3cfa6';
const house = (roof, w = 4, trim = WD) => { const h = w / 2; return [
  ['box', [w + 0.3, 0.55, 3.7], ST2, [0, 0.12, 0]], ['box', [w - 0.2, 2.1, 3.2], PL, [0, 1.4, 0]], ['cyl', [1.42, 1.42, w - 0.25, 3], PL, [0, 3.1, 0], [-1.5708, 0, 1.5708], [1.32, 1, 0.9]],
  ...[-h + 0.12, 0, h - 0.12].flatMap((a) => [['box', [0.22, 2.25, 0.2], trim, [a, 1.4, 1.58]], ['box', [0.22, 2.25, 0.2], trim, [a, 1.4, -1.58]]]), ['box', [w, 0.2, 0.22], trim, [0, 2.42, 1.6]], ['box', [w, 0.2, 0.22], trim, [0, 2.42, -1.6]], ['box', [0.14, 1.9, 0.12], trim, [h - 0.75, 1.5, 1.6], [0, 0, 0.75]],
  ...[0, 1, 2, 3, 4].flatMap((i) => [1, -1].map((s) => ['box', [w + 0.75 - (i % 2) * 0.12, 0.17, 0.72], i % 2 ? roof[0] : roof[1], [0, 2.38 + i * 0.46, s * (2.12 - i * 0.46)], [s * 0.7, 0, 0], 1, 0, 'kiremit'])), ['cyl', [0.15, 0.15, w + 0.9, 8], trim, [0, 4.55, 0], [0, 0, 1.5708]], ['ball', [0.2, 10], '#d9a441', [h + 0.45, 4.55, 0]], ['ball', [0.2, 10], '#d9a441', [-h - 0.45, 4.55, 0]],
  ['box', [0.62, 1.9, 0.62], ST, [h * 0.55, 4.1, -0.75]], ['box', [0.8, 0.2, 0.8], ST2, [h * 0.55, 5.05, -0.75]],
  ['box', [1.05, 1.65, 0.16], '#7a4a28', [-h * 0.45, 1.15, 1.62]], ['box', [1.3, 0.16, 0.3], trim, [-h * 0.45, 2.05, 1.66]], ['ball', [0.06, 8], '#e8b04a', [-h * 0.45 + 0.35, 1.15, 1.72], [0, 0, 0], 1, 1], ['box', [1.5, 0.2, 0.7], ST, [-h * 0.45, 0.18, 2.05]],
  ['box', [0.85, 0.75, 0.12], '#c07f30', [h * 0.42, 1.6, 1.6], [0, 0, 0], 1, 2], ...[-0.21, 0.21].map((a) => ['box', [0.035, 0.75, 0.15], '#3a2a1c', [h * 0.42 + a, 1.6, 1.61]]), ...[-0.13, 0.12].map((a) => ['box', [0.85, 0.035, 0.15], '#3a2a1c', [h * 0.42, 1.6 + a, 1.61]]), ...[-0.48, 0.48].map((a) => ['box', [0.11, 0.86, 0.18], trim, [h * 0.42 + a, 1.6, 1.64]]), ['box', [1.05, 0.12, 0.2], trim, [h * 0.42, 2.0, 1.66]], ['box', [0.08, 0.75, 0.16], trim, [h * 0.42, 1.6, 1.62]], ['box', [1.1, 0.24, 0.3], trim, [h * 0.42, 1.1, 1.72]], ...[-0.35, 0, 0.35].map((a, i) => ['ball', [0.16, 9], ['#e8627a', '#ffd35a', '#ffffff'][i], [h * 0.42 + a, 1.28, 1.76]]), ['box', [0.12, 0.7, 0.75], '#c07f30', [h - 0.08, 1.6, 0], [0, 0, 0], 1, 2], ...[-0.4, 0.4].map((a) => ['box', [0.18, 0.86, 0.1], trim, [h - 0.05, 1.6, a]]), ...[-0.4, 0.4].map((a) => ['box', [0.2, 0.1, 0.96], trim, [h - 0.04, 1.6 + a, 0]]), ['box', [0.15, 0.7, 0.05], '#3a2a1c', [h - 0.07, 1.6, 0]], ['box', [0.15, 0.04, 0.75], '#3a2a1c', [h - 0.07, 1.6, 0]],
]; };
const lamp = [['cyl', [0.07, 0.1, 2.1, 8], WD, [0, 1, 0]], ['cap', [0.045, 0.5], WD, [0.22, 1.98, 0], [0, 0, 1.4]], ['cone', [0.2, 0.16, 8], '#39414f', [0.45, 1.86, 0]], ['cyl', [0.11, 0.13, 0.26, 8], '#ffd27a', [0.45, 1.65, 0], [0, 0, 0], 1, 2], ['cyl', [0.15, 0.12, 0.06, 8], '#39414f', [0.45, 1.5, 0]]];
const fence = [...[-1, 0, 1].map((a) => ['cyl', [0.07, 0.09, 0.95, 7], WD, [a, 0.4, 0]]), ['box', [2.3, 0.11, 0.07], WOOD, [0, 0.65, 0.03], [0, 0, 0.02]], ['box', [2.3, 0.11, 0.07], WOOD, [0, 0.35, 0.03], [0, 0, -0.02]]];
const stall = (c) => [['box', [2.4, 0.85, 1], WOOD, [0, 0.42, 0]], ...[-1.1, 1.1].flatMap((x) => [['cyl', [0.06, 0.07, 2.3, 7], WD, [x, 1.15, 0.45]], ['cyl', [0.06, 0.07, 2, 7], WD, [x, 1, -0.5]]]), ...[0, 1, 2, 3, 4].map((i) => ['box', [0.52, 0.09, 1.7], i % 2 ? '#f4ead2' : c, [-1.04 + i * 0.52, 2.2, 0], [0.25, 0, 0]]), ...[0, 1, 2, 3, 4, 5, 6].map((i) => ['ball', [0.13, 8], ['#e0503a', '#f0b23c', '#7fae3a'][i % 3], [-0.9 + i * 0.3, 0.95, (i % 2) * 0.25]])];
const tent = (c, d) => [['cone', [1.9, 2.6, 9], c, [0, 1.25, 0]], ['cone', [1.45, 1.5, 9], d, [0, 1.95, 0]], ['cone', [0.7, 1.6, 6], '#2c1c12', [0, 0.7, 1.12], [-0.3, 0, 0]], ['cyl', [0.05, 0.05, 1.1, 6], WD, [0.14, 2.8, 0], [0, 0, 0.3]], ['cyl', [0.05, 0.05, 1.1, 6], WD, [-0.14, 2.8, 0], [0, 0, -0.3]], ['tor', [1.62, 0.08, 20], '#6b2c1a', [0, 0.4, 0], [1.57, 0, 0]], ['ball', [0.17, 10], '#efe4c8', [0.95, 0.9, 1.05]], ['cone', [0.06, 0.25, 6], '#efe4c8', [1.1, 1.05, 1.1], [0, 0, -0.7]]];
const palis = Array.from({ length: 7 }, (_, i) => [['cyl', [0.18, 0.21, 2 + (i * 7 % 3) * 0.14, 8], i % 2 ? '#7a5532' : '#6a492c', [i * 0.4 - 1.2, 0.95, 0]], ['cone', [0.19, 0.45, 8], '#94703f', [i * 0.4 - 1.2, 2.15 + (i * 7 % 3) * 0.07, 0]]]).flat();
const banner = (c) => [['cyl', [0.07, 0.09, 3.3, 7], WD, [0, 1.6, 0]], ['box', [0.95, 1.5, 0.07], c, [0.5, 2.35, 0]], ['cone', [0.35, 0.5, 3], c, [0.5, 1.4, 0], [3.14, 0, 0], [1.3, 1, 0.12]], ['ball', [0.22, 11], '#e8dcc0', [0, 3.35, 0]], ['gem', [0.22], '#e8b04a', [0.5, 2.4, 0.05], [0, 0, 0], [1, 1, 0.3], 1]];
const tomb = (i) => (i % 3 === 0 ? [['box', [0.75, 1, 0.24], '#8a8f98', [0, 0.45, 0], [0.06, 0, 0.05]], ['cyl', [0.375, 0.375, 0.24, 14], '#8a8f98', [0, 0.95, 0], [1.571 + 0.06, 0, 0.05]], ['box', [0.4, 0.07, 0.27], '#5f6670', [0, 0.75, 0.02]], ['box', [0.85, 0.12, 1.5], '#7d6a4a', [0, 0.02, 0.85]]] : i % 3 === 1 ? [['box', [0.2, 1.3, 0.2], '#8a8f98', [0, 0.6, 0], [0, 0, 0.08]], ['box', [0.8, 0.2, 0.2], '#8a8f98', [0, 0.95, 0], [0, 0, 0.08]], ['box', [0.6, 0.2, 0.5], '#747d88', [0, 0.05, 0]]] : [['box', [0.9, 0.25, 0.7], '#747d88', [0, 0.1, 0]], ['box', [0.6, 1.4, 0.4], '#8a8f98', [0, 0.85, 0], [0, 0.1, 0]], ['cone', [0.42, 0.4, 4], '#747d88', [0, 1.7, 0], [0, 0.785, 0]]]);
const pillar = (h, moss = '#5f9a4a') => [['cyl', [0.72, 0.82, 0.32, 14], '#7d8790', [0, 0.12, 0]], ['cyl', [0.6, 0.68, 0.2, 14], '#99a3ab', [0, 0.36, 0]], ['cyl', [0.44, 0.5, h, 14], '#a3acb3', [0, h / 2 + 0.4, 0]], ...[0, 1, 2, 3, 4, 5].map((i) => ['cyl', [0.07, 0.08, h, 6], '#8b959e', [cos(i * 1.05) * 0.45, h / 2 + 0.4, sin(i * 1.05) * 0.45]]), ['ball', [0.5, 12], moss, [0.08, h + 0.38, 0], [0, 0, 0], [1, 0.35, 1]], ['rock', [0.34, h], '#8b959e', [0.95, 0.12, 0.5]]];
const crys = (c, l, s = 1) => [['gem', [0.5 * s], c, [0, 0.9 * s, 0], [0, 0, 0], [0.6, 2.2, 0.6], 1.7], ['gem', [0.32 * s], l, [0.42 * s, 0.5 * s, 0.1], [0, 0, -0.4], [0.6, 2, 0.6], 1.7], ['gem', [0.3 * s], c, [-0.38 * s, 0.45 * s, 0.15], [0, 0, 0.45], [0.6, 2, 0.6], 1.7], ['rock', [0.4 * s, 3], ST2, [0, 0.05, 0], [0, 0, 0], [1.6, 0.6, 1.3]]];
const web = [...[0, 1, 2, 3, 4, 5].map((i) => ['cyl', [0.015, 0.015, 3, 4], '#e8eef0', [0, 1.6, 0], [0, 0, i * 0.524]]), ...[0.45, 0.85, 1.25].map((r) => ['tor', [r, 0.014, 12], '#e8eef0', [0, 1.6, 0]]), ['cyl', [0.12, 0.2, 3.6, 7], '#6a5a4c', [-1.55, 1.6, 0], [0, 0, 0.1]], ['cyl', [0.12, 0.2, 3.6, 7], '#6a5a4c', [1.55, 1.6, 0], [0, 0, -0.1]]];
const cocoon = [['ball', [0.42, 12], '#dfe3dc', [0, 0.55, 0], [0, 0, 0.15], [0.8, 1.5, 0.8]], ['tor', [0.33, 0.03, 14], '#ffffff', [0, 0.6, 0], [1.3, 0, 0]], ['tor', [0.3, 0.03, 14], '#ffffff', [0, 0.85, 0], [1.8, 0, 0]], ['tor', [0.3, 0.03, 14], '#ffffff', [0, 0.35, 0], [1.6, 0.2, 0]]];
const lava = (s) => [['cyl', [1.5 * s, 1.5 * s, 0.1, 18], '#ff6a1a', [0, 0.1, 0], [0, 0, 0], [1, 1, 0.75], 2], ['cyl', [0.95 * s, 0.95 * s, 0.12, 16], '#ffc04a', [0.1, 0.12, 0], [0, 0, 0], [1, 1, 0.7], 2], ...Array.from({ length: 9 }, (_, i) => ['rock', [0.42 * s, i], '#3a3032', [cos(i * 0.7) * 1.55 * s, 0.08, sin(i * 0.7) * 1.2 * s], [0, i, 0], [1.1, 0.7, 1]])];
const spike = [['cone', [0.55, 3.2, 6], '#3c3236', [0, 1.4, 0], [0.1, 0, 0.12]], ['cone', [0.38, 2.1, 6], '#4a3c3e', [0.6, 0.9, 0.2], [0, 0, -0.35]], ['cone', [0.32, 1.7, 6], '#33292c', [-0.55, 0.7, 0.1], [0, 0, 0.4]], ['box', [0.05, 1.3, 0.05], '#ff7a2a', [0.12, 1.1, 0.42], [0.1, 0, 0.3], 1, 2]];

export function buildWorld(scene, ev) {
  const W = { sv: 0, fires: [], cook: [], shrines: [], spin: [], cells: [], scat: {}, flick: [], glows: [] }, maps = textures(); uni.hm.value = maps.hTex; uni.hk.value.set(0.5 - maps.O, maps.N); ground(scene, maps, W);
  const cells = new Map(), taken = [], K = 30;
  const add = (parts, x, z, ry = 0, s = 1, r = 0, dy = 0) => { const k = hk(floor(x / K), floor(z / K)); let b = cells.get(k); if (!b) cells.set(k, b = Object.assign(new Buf(), { cx: floor(x / K) * K + K / 2, cz: floor(z / K) * K + K / 2 })); b.add(Array.isArray(parts) ? new Buf().parts(parts) : parts, x, H(x, z) + dy, z, ry, s); if (r) solid(x, z, r); taken.push([x, z, (r || 0.8) + 1.4, parts.length === 0]); };
  const glow = (x, y, z, c, s, fl) => { const g = glowSprite(c, s); g.position.set(x, H(x, z) + y, z); scene.add(g); W.glows.push(g); if (fl) { g.material.depthTest = false; W.flick.push([g, s]); } return g; }, fire = (x, z, s = 1) => { add([...[0, 1, 2, 3, 4].map((i) => ['cyl', [0.09, 0.11, 1.1, 7], '#5a3a22', [0, 0.18, 0], [1.3, i * 1.26, 0]]), ...[0, 1, 2, 3, 4, 5, 6].map((i) => ['rock', [0.22, i], ST2, [cos(i * 0.9) * 0.85, 0.06, sin(i * 0.9) * 0.85]])], x, z, 0, s, 0.8 * s); W.fires.push([x, H(x, z) + 0.35, z, s]); glow(x, 0.8, z, '#ff7a22', 5 * s, 1); W.cook.push([x, z, s]); };
  // Pişirme ocağı: ateşin üstünde üç ayaklı kazan, çevresinde kütük oturaklar
  const ocak = (x, z) => { fire(x, z, 0.85); add([...[0, 1, 2].map((i) => ['cyl', [0.03, 0.04, 1.95, 6], '#4a3322', [cos(i * 2.094) * 0.42, 0.92, sin(i * 2.094) * 0.42], [-sin(i * 2.094) * 0.46, 0, cos(i * 2.094) * 0.46]]), ['cyl', [0.012, 0.012, 0.75, 5], '#2b2b30', [0, 1.4, 0]], ['ball', [0.33, 16], '#26272c', [0, 0.92, 0], [0, 0, 0], [1, 0.8, 1], 0.45], ['tor', [0.3, 0.035, 18], '#3a3b42', [0, 1.1, 0], [1.571, 0, 0], [1, 1, 1], 0.6], ['cyl', [0.27, 0.27, 0.03, 16], '#8a5a2c', [0, 1.09, 0]]], x, z); for (const a of [0.5, 2.7, 4.6]) add([['cyl', [0.2, 0.22, 1.15, 10], '#6a4a2e', [0, 0.2, 0], [0, 0, 1.571]], ['cyl', [0.205, 0.205, 1.17, 10], '#a8804e', [0, 0.2, 0], [0, 0, 1.571], [0.8, 1, 0.8]]], x + cos(a) * 1.75, z + sin(a) * 1.75, 1.571 - a, 1, 0.45); };
  if (V) ocak(-12.4, 8.2); else { ocak(-6.2, 8.4); ocak(-98.6, 45); }
  const line = (p, x0, z0, x1, z1, step, r = 0.09) => { const l = hypot(x1 - x0, z1 - z0), n = Math.round(l / step), a = -atan2(z1 - z0, x1 - x0); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; add(p, mix(x0, x1, t), mix(z0, z1, t), a, 1); } wall((x0 + x1) / 2, (z0 + z1) / 2, l / 2, r, a); };

  // Köprüler
  const br = []; for (let i = 0; i < 31; i++) { const a = -9 + i * 0.6; br.push(['box', [0.54, 0.15, 3.7], i % 3 ? WOOD : '#7a5430', [a, 0.42 + 0.55 * (1 - (a / 9.4) ** 2) - 0.08, 0], [0, 0, -a * 0.012]]); }
  for (const s of [-1.85, 1.85]) for (let i = 0; i < 7; i++) { const a = -9 + i * 3, y = 0.42 + 0.55 * (1 - (a / 9.4) ** 2); br.push(['cyl', [0.13, 0.16, 2.6, 8], WD, [a, y - 0.35, s]], ['ball', [0.17, 9], '#d9a441', [a, y + 0.98, s]]); if (i < 6) { const b = a + 3, y2 = 0.42 + 0.55 * (1 - (b / 9.4) ** 2); for (const q of [0.45, 0.82]) br.push(['cyl', [0.05, 0.05, 3.05, 7], WOOD, [a + 1.5, (y + y2) / 2 + q, s], [0, 0, 1.571 + atan2(y2 - y, 3)]]); } }
  const bb = new Buf().parts(br); for (const [x, z] of BRIDGES) { const k = hk(floor(x / K), floor(z / K)); let b = cells.get(k); if (!b) cells.set(k, b = Object.assign(new Buf(), { cx: floor(x / K) * K + K / 2, cz: floor(z / K) * K + K / 2 })); b.add(bb, x, 0, z); for (const q of [-1.85, 1.85]) wall(x, z + q, 9.15, 0.1); }

  const hs = (r, w, x, z, a, s = 1) => { add(house(r, w), x, z, a, s); walls(x, z, a, s, [[0, 0, w / 2 + 0.15, 1.85], [-w * 0.225, 2.05, 0.75, 0.35]]); taken[taken.length - 1][2] = 4.1 * s; { const p = w * 0.275 * s, q = -0.75 * s; YA.baca.push([x + cos(a) * p + sin(a) * q, terrain(x, z) + 5.2 * s, z - sin(a) * p + cos(a) * q]); } };
  if (V) kiyiKur({ W, scene, add, glow, fire, ocak, line, hs, walls, wall, solid, taken, H, terrain, rr, blocked, roadDist, uni, K: { house, lamp, fence, stall, tent, palis, banner, tomb, pillar, crys, WOOD, WD, ST, ST2, PL } });
  else {
  // Asterra Köyü
  const R1 = ['#b4532a', '#c96a38'], R2 = ['#3f6f8f', '#5288a8'], R3 = ['#8f3f4a', '#ab5560'];
  hs(R1, 4, -10, -7, 0.7); hs(R2, 4.6, 10.4, -7.4, -0.7, 1.05); hs(R3, 4, -13.4, 4.8, 1.3); hs(R1, 4.4, 15.4, 3.6, -1.5); hs(R2, 4, -9, 13.4, 2.5, 0.95); hs(R3, 5, 0.4, -14.6, 0.05, 1.1); hs(R1, 4, -19, -3.6, 1.2); hs(R2, 4, 19, -9, -0.9);
  add([['cyl', [0.95, 1.05, 0.75, 16], ST, [0, 0.35, 0]], ['cyl', [0.75, 0.75, 0.78, 16], '#2f7d9d', [0, 0.36, 0]], ['tor', [0.92, 0.13, 20], ST2, [0, 0.75, 0], [1.571, 0, 0]], ['cyl', [0.07, 0.08, 1.7, 8], WD, [0.85, 1.35, 0]], ['cyl', [0.07, 0.08, 1.7, 8], WD, [-0.85, 1.35, 0]], ['cyl', [0.06, 0.06, 1.7, 8], WOOD, [0, 1.85, 0], [0, 0, 1.571]], ['cone', [1.45, 0.85, 8], '#b4532a', [0, 2.55, 0]], ['cyl', [0.18, 0.15, 0.3, 9], WOOD, [0.2, 1.2, 0]]], 2.6, 0.4, 0.4, 1, 1.1);
  buildVillage(add, glow, Object.assign(W, { H, wall })); ev(glow, W, wall); for (const [a, b, r] of [[-3, 0, 5], [3, 0, 5], [0, 4, 2.6], [-3.4, 3.4, 2.4], [3.4, 3.4, 2.4]]) taken.push([EV[0] + a, EV[1] + b, r, true]);
  add(stall('#4f9a4a'), -13, 9.4, 1.9, 1, 1.2);
  for (const [x, z] of [[-3.6, 5.8], [5.2, -6.6], [-6, -8.6], [6.6, 6.4], [0.4, -10.6], [-16, 1], [14, -2], [-4, 14], [24, 13], [-24, 6], [10, -22], [-14, -24]]) { const a = rr(0, 6); add(lamp, x, z, a, 1, 0.2); glow(x + cos(a) * 0.45, 1.65, z - sin(a) * 0.45, '#ffa742', 2); }
  const crate = [['box', [0.9, 0.9, 0.9], '#9b6c3c', [0, 0.45, 0], [0, 0.2, 0]], ['box', [0.94, 0.12, 0.94], WD, [0, 0.45, 0], [0, 0.2, 0]], ['box', [0.7, 0.7, 0.7], '#8b5f34', [0.95, 0.35, 0.2], [0, 0.6, 0]], ['cyl', [0.4, 0.36, 0.95, 12], '#7a4f2a', [-0.95, 0.47, 0.1]], ['tor', [0.4, 0.035, 16], '#59616c', [-0.95, 0.7, 0.1], [1.57, 0, 0], 1, 0.8]]; for (const [x, z, a] of [[-7.4, -2.6, 0.5], [13, -4, 1], [-10.6, 9.6, 2], [70, -45, 1], [112, -68, 2], [92, -50, 0.4]]) add(crate, x, z, a, 0.9, 0.9);
  // Tarla ve yel değirmeni
  const wheat = []; for (let i = 0; i < 150; i++) wheat.push(['cone', [0.09, 0.95, 4], i % 3 ? '#e6bf55' : '#d2a43c', [(i % 15) * 0.42 - 3 + rr(-0.1, 0.1), 0.42, (floor(i / 15) - 4.5) * 0.62 + rr(-0.1, 0.1)], [rr(-0.15, 0.15), 0, rr(-0.15, 0.15)]]);
  for (const [x, z] of [[20, 22], [27.5, 22], [20, 30]]) add([['box', [6.8, 0.2, 6.6], '#7a5636', [0, 0.0, 0]], ...wheat], x, z); line(fence, 16, 18, 31.5, 18, 2.4); line(fence, 31.5, 18, 31.5, 26, 2.4); line(fence, 16, 20, 16, 34, 2.4);
  add([['cyl', [1.35, 2, 5, 14], '#ece0c4', [0, 2.4, 0]], ['cyl', [2, 2.15, 0.9, 14], ST, [0, 0.35, 0]], ['cone', [1.75, 1.7, 14], '#b4532a', [0, 5.7, 0]], ['box', [0.95, 1.6, 0.3], '#7a4a28', [0, 1.3, 1.78]], ['box', [0.6, 0.6, 0.2], '#ffcf6a', [0, 3.4, 1.55], [0, 0, 0], 1, 2]], 30, 12, 0.1, 1.1, 2.4);
  const mill = new T.Mesh(merge([0, 1, 2, 3].flatMap((i) => { const a = i * PI / 2, r = [0, 0, a]; return [['box', [0.13, 3.6, 0.1], WD, [-sin(a) * 1.9, cos(a) * 1.9, 0], r], ['box', [0.75, 2.8, 0.05], '#f4ead2', [-sin(a) * 2.15 + cos(a) * 0.42, cos(a) * 2.15 + sin(a) * 0.42, -0.02], r]]; })), propMat); mill.position.set(30.2, H(30, 12) + 5.1, 14.3); mill.castShadow = true; scene.add(mill); W.mill = mill;

  // Gümüş Göl: iskele ve balıkçı kulübesi
  hs(R2, 4, -99, 53, -1.9); add([...Array.from({ length: 16 }, (_, i) => ['box', [0.55, 0.14, 2.2], i % 3 ? WOOD : '#7a5430', [-i * 0.6, 0.15, 0]]), ...[0, 3, 6, 9].flatMap((i) => [1, -1].map((s) => ['cyl', [0.12, 0.14, 2.2, 8], WD, [-i, 0, s]]))], -103, 45.4, 0, 1, 0, -0.1);
  add([['ball', [1, 16], '#8a5a30', [0, 0, 0], [0, 0, 0], [0.75, 0.5, 1.9]], ['ball', [0.9, 16], '#4a2f1c', [0, 0.24, 0], [0, 0, 0], [0.72, 0.36, 1.86]], ['box', [1.2, 0.1, 0.35], WOOD, [0, 0.3, 0.3]], ['box', [1.1, 0.1, 0.35], WOOD, [0, 0.3, -0.7]]], -112, 50, 0.7, 1, 0, -0.35 - H(-112, 50));
  // Kurt Tepeleri: taş çember ve inler
  for (let i = 0; i < 9; i++) { const a = i * 0.698; if (i !== 2) add([['rock', [0.75, i], '#8b949e', [0, 1.1, 0], [0, i, 0.1], [0.8, 2.1, 0.6]]], -104 + cos(a) * 9, -86 + sin(a) * 9, -a, 1, 0.7); } add(crys('#9fd8ff', '#dff4ff', 0.8), -104, -92, 0, 1, 0.8); glow(-104, 1, -92, '#5fc0ff', 4);
  for (const [x, z, a] of [[-74, -60, 0.4], [-118, -92, 1.4], [-84, -102, 2.6]]) add([['rock', [2, 5], '#7f8892', [0, 0.7, 0], [0, 0, 0], [1.2, 0.95, 1]], ['ball', [0.95, 14], '#171410', [0, 0.55, 1.35], [0, 0, 0], [1, 0.95, 0.7]], ...[0, 1, 2].map((i) => ['cap', [0.05, 0.4], '#efe6cc', [-0.8 + i * 0.7, 0.05, 2.3], [1.5, i, 0]])], x - 7, z - 5, a, 1.1, 2.3);
  // Goblin Toprakları
  for (const [x, z, a, c, d] of [[70, -42, 0.6, '#8c6a45', '#7a5535'], [84, -78, 1.6, '#8c6a45', '#6f4a30'], [94, -76, -0.6, '#94603f', '#7a4a30'], [110, -36, 2.8, '#8c6a45', '#7a5535'], [128, -48, -1.6, '#94603f', '#7a4a30'], [130, -66, -1.4, '#8c6a45', '#7a5535'], [110, -52, 0.8, '#7a4a3a', '#8f2d24']]) add(tent(c, d), x, z, a, 1.15, 1.9);
  fire(76, -38, 0.9); fire(90, -66, 1); fire(118, -48, 1.2); fire(122, -80, 0.9);
  for (let a = 0.5; a < 5.9; a += 0.16) { const x = 118 + cos(a + 2.9) * 17, z = -58 + sin(a + 2.9) * 17; if (roadDist(x, z) > 2.8 && !blocked(x, z, 0.2)) { add(palis, x, z, -(a + 2.9) + 1.57); wall(x, z, 1.4, 0.22, -(a + 2.9) + 1.57); } }
  for (const [x, z] of [[62, -40], [62, -48.5], [98, -64], [105, -56], [112, -84], [124, -62], [88, -56]]) add(banner('#8f2d24'), x, z, rr(-0.4, 0.4), 1, 0.25);
  for (const [x, z] of [[82, -44], [132, -78]]) add([...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ['cyl', [0.12, 0.17, 4.6, 7], WD, [a, 2.2, b], [b * -0.05, 0, a * 0.05]]), ['box', [2.6, 0.2, 2.6], WOOD, [0, 3.4, 0]], ['box', [2.6, 0.7, 0.12], '#7a5532', [0, 3.9, 1.25]], ['box', [0.12, 0.7, 2.6], '#7a5532', [1.25, 3.9, 0]], ['box', [0.12, 0.7, 2.6], '#7a5532', [-1.25, 3.9, 0]], ['cone', [2.1, 1.2, 4], '#7a4a30', [0, 5.4, 0], [0, 0.785, 0]]], x, z, 0.2, 1, 1.6);
  // Mantar Korusu: dev mantarlar
  for (const [x, z, s, c] of [[-84, 132, 3.5, '#8a4fc0'], [-104, 134, 2.8, '#cf4436'], [-76, 158, 3.1, '#3f8fc8'], [-108, 168, 3.8, '#8a4fc0'], [-122, 152, 2.7, '#cf4436'], [-60, 128, 2.5, '#3f8fc8'], [-90, 178, 3, '#cf4436']]) { add([['cyl', [0.16, 0.26, 1.2, 14], '#efe0d0', [0, 0.55, 0], [0.04, 0, 0.05]], ['tor', [0.19, 0.04, 16], '#fff3e4', [0, 0.85, 0], [1.57, 0, 0]], ['ball', [0.85, 22], c, [0.04, 1.12, 0], [0.05, 0, 0.06], [1, 0.55, 1]], ['cyl', [0.8, 0.35, 0.12, 20], '#ffd9ef', [0.04, 1.02, 0], [0, 0, 0], 1, 0], ...Array.from({ length: 9 }, (_, i) => { const a = i * 2.4, r = 0.2 + (i % 4) * 0.16; return ['ball', [0.09 + (i % 3) * 0.03, 16], '#d5fff4', [0.04 + cos(a) * r, 1.12 + 0.46 * sqrt(max(0, 1 - (r / 0.85) ** 2)), sin(a) * r], [0, 0, 0], [1, 0.5, 1], 1.8]; })], x, z, 0, s, 0.32 * s); glow(x, s * 0.9, z, '#8fb0ff', s * 1.9); }
  // Mezarlık
  let ti = 0; for (const [cx, cz] of [[104, 40], [126, 38], [118, 60], [140, 48], [106, 66]]) for (let i = 0; i < 7; i++) { const x = cx + (i % 4) * 3 - 4 + rr(-0.6, 0.6), z = cz + floor(i / 4) * 4 - 2 + rr(-0.5, 0.5); if (roadDist(x, z) > 2.6) add(tomb(ti++), x, z, rr(-0.25, 0.25), 1, 0.5); }
  add([['box', [6, 3.4, 0.7], '#8a8f98', [0, 1.6, -3]], ['box', [0.7, 3.4, 6], '#8a8f98', [-3, 1.6, 0]], ['box', [0.7, 2, 3], '#7d838c', [3, 0.9, -1.6]], ['box', [2, 5.4, 2], '#8a8f98', [-3.2, 2.6, -3.2]], ['cone', [1.8, 2, 4], '#5a5460', [-3.2, 6.2, -3.2], [0, 0.785, 0]], ['box', [0.5, 1.5, 0.2], '#7fd8ff', [-3.2, 3.4, -2.2], [0, 0, 0], 1, 2], ['box', [0.7, 1.5, 0.8], '#7fd8ff', [0.6, 1.9, -3], [0, 0, 0], [1, 1, 1], 2], ['rock', [0.7, 2], '#7d838c', [2.6, 0.3, 1.6]]], 131, 62, -0.3, 1.1); walls(131, 62, -0.3, 1.1, [[0, -3, 3, 0.35], [-3, 0, 0.35, 3], [3, -1.6, 0.35, 1.5], [-3.2, -3.2, 1, 1]]); solid(131 + 2.4, 62 + 2.4, 0.7); for (const [x, z] of [[90, 27], [98, 48], [122, 50], [136, 60]]) { add(pillar(2.4, '#a5733c'), x, z, rr(0, 6), 1, 0.75); } line(fence, 90, 24, 104, 26, 2.4); for (const [x, z] of [[110, 42], [128, 54], [100, 58]]) glow(x, 1, z, '#7fd0ff', 3, 1);
  // Örümcek Vadisi
  for (const [x, z, a] of [[0, 118, 0.3], [26, 126, -0.6], [-18, 150, 1.1], [30, 160, -0.3], [2, 166, 0.5], [44, 158, 1.3], [16, 178, 0]]) add(web, x, z, a, 1.15, 0); for (let i = 0; i < 26; i++) { const a = rr(0, 6.3), d = rr(8, 40), x = 14 + cos(a) * d, z = 146 + sin(a) * d; if (!blocked(x, z, 0.6) && roadDist(x, z) > 3) add(cocoon, x, z, a, rr(0.7, 1.4), 0.4); }
  // Titan Kayalıkları
  for (const [x, z, s, h] of [[-12, -118, 1.4, 2], [22, -126, 1.7, 1.6], [-26, -140, 1.8, 2.2], [30, -148, 1.5, 2.4], [-4, -160, 1.6, 1.8], [24, -166, 1.9, 1.4], [0, -186, 1.7, 2.1], [44, -190, 1.6, 1.8], [-32, -166, 1.8, 1.9], [16, -152, 1.2, 1.7]]) add([['rock', [1.3, x], '#a59a86', [0, h * 0.8, 0], [0, x, 0], [1, h, 0.95]], ['rock', [0.9, z], '#94897a', [1.2, 0.5, 0.4], [0, z, 0], [1, 0.9, 1]], ['rock', [0.7, 4], '#b5a890', [-1.1, 0.35, 0.5]]], x, z, 0, s, 1.5 * s);
  add([['rock', [1.2, 7], '#a59a86', [-3, 2, 0], [0, 0, 0], [0.9, 2.4, 0.9]], ['rock', [1.2, 9], '#a59a86', [3, 2, 0], [0, 0, 0], [0.9, 2.4, 0.9]], ['rock', [1.4, 5], '#b5a890', [0, 4.6, 0], [0, 0, 0], [3, 0.65, 0.9]]], 7, -110, 0.15); solid(4, -110.4, 1.2); solid(10, -109.6, 1.2);
  // Ayaz Zirvesi
  for (const [x, z, s] of [[-92, -160, 1.6], [-116, -152, 1.3], [-124, -176, 2.2], [-88, -192, 1.8], [-108, -200, 1.5], [-142, -182, 1.7], [-70, -170, 1.5], [-104, -170, 1.2]]) { add(crys('#7fc8ff', '#dff6ff', 1.3), x, z, rr(0, 6), s, 0.9 * s); glow(x, 1.4 * s, z, '#7fc8ff', 5 * s); }
  // Kül Vadisi
  for (const [x, z, s] of [[126, 142, 1.5], [150, 144, 1.9], [118, 172, 1.7], [142, 174, 1.4], [166, 156, 2], [108, 146, 1.3], [156, 182, 1.6]]) { add(lava(s), x, z, rr(0, 6), 1, 1.7 * s); glow(x, 0.4, z, '#ff5a1a', 6.5 * s, 1); W.fires.push([x, H(x, z) + 0.2, z, s]); }
  // Cehennem Şövalyesi'nin çemberi: lav yarıkları, dikitler ve yanan mangallar
  { const [hx, hz, hr] = HELL; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + 0.5, x = hx + cos(a) * hr * 0.62, z = hz + sin(a) * hr * 0.62; add(lava(1.1), x, z, a, 1, 0); glow(x, 0.4, z, '#ff5a1a', 6, 1); W.fires.push([x, H(x, z) + 0.2, z, 1.1]); } for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + 0.2, x = hx + cos(a) * (hr + 2), z = hz + sin(a) * (hr + 2); if (cos(a - 3.6) > 0.8) continue; add(spike, x, z, a, 1.5 + (i % 3) * 0.35, 0.9); } }
  for (let i = 0; i < 24; i++) { const a = rr(0, 6.3), d = rr(8, 48), x = 138 + cos(a) * d, z = 154 + sin(a) * d; if (!blocked(x, z, 1) && roadDist(x, z) > 3.2) add(spike, x, z, a, rr(0.8, 1.5), 0.8); }
  for (const [x, z, s] of [[-84, -206, 1.6], [-94, -202, 1.3], [-74, -200, 1.7], [-76, -188, 1.2]]) add(crys('#9fd8ff', '#ffffff', 1.5), x, z, rr(0, 6), s, 0.9 * s);
  // Kızıl Kuşak kampı
  for (const [x, z, a, q] of [[-76, 47, 1.2, 1.1], [-65, 60, 2.9, 1.05], [-50, 48, -1.4, 1.1], [-43, 95, 1.8, 1]]) add(tent('#8a3a34', '#5e2a28'), x, z, a, q, 1.85);
  fire(-63, 47.5, 0.9); fire(-37, 90, 0.8); for (const [x, z] of [[-58, 38], [-73, 41], [-55, 57], [-32, 94]]) add(banner('#a8272f'), x, z, rr(-0.4, 0.4), 0.95, 0.25); for (const [x, z, a] of [[-70, 49, 1], [-55, 44, 2.3], [-40, 86, 0.4]]) add(crate, x, z, a, 0.85, 0.85); line(palis, -80, 40, -80, 56, 2.8, 0.22); line(palis, -74, 63, -58, 65, 2.8, 0.22);
  // Sisli Bataklık: keşiş kulübesi, batık tapınak ve sazlıklar
  hs(['#5a6a44', '#6d7d52'], 4, -123, 150, -0.7, 0.95); for (const [x, z] of [[-126, 158.5], [-137, 162.5], [-150, 154.5], [-163, 156]]) { const a = rr(0, 6); add(lamp, x, z, a, 1, 0.2); glow(x + cos(a) * 0.45, 1.65, z - sin(a) * 0.45, '#a8ffb0', 2.4); }
  for (const [x, z, h] of [[-170, 128, 2.4], [-164, 127, 1.2], [-158, 130, 3], [-172, 137, 1], [-156, 139, 1.8], [-184, 180, 2.6], [-176, 186, 1.4], [-164, 186, 2.2], [-186, 168, 1.6], [-143, 185, 2], [-151, 173, 1.2]]) add(pillar(h, '#4a7a4a'), x, z, rr(0, 6), 1, 0.75);
  const reed = [...Array.from({ length: 11 }, (_, i) => ['cone', [0.035, 1 + (i % 4) * 0.25, 4], i % 3 ? '#6f8048' : '#8a8a50', [cos(i * 2.4) * (0.1 + i * 0.045), 0.5, sin(i * 2.4) * (0.1 + i * 0.045)], [sin(i * 2.4) * 0.16, 0, -cos(i * 2.4) * 0.16]]), ...[0, 1, 2].map((i) => ['cap', [0.05, 0.22], '#6a3f26', [cos(i * 2.1) * 0.28, 1.25 + i * 0.1, sin(i * 2.1) * 0.28]])];
  for (const [px, pz, pr] of PONDS) { for (let i = 0; i < pr * 1.5; i++) { const a = rr(0, 6.3), r = pr + rr(-0.6, 1.1), x = px + cos(a) * r, z = pz + sin(a) * r; if (terrain(x, z) > -0.95 && roadDist(x, z) > 2.4) add(reed, x, z, a, rr(0.8, 1.35)); } for (let i = 0; i < 6; i++) { const a = rr(0, 6.3), r = rr(0.2, 0.75) * pr; add([['cyl', [0.5, 0.5, 0.05, 14], i % 2 ? '#4d7a3c' : '#3f6b3a', [0, 0, 0]], ...(i % 3 ? [] : [['ball', [0.14, 9], '#e8d5ff', [0.1, 0.1, 0], [0, 0, 0], [1, 0.8, 1]]])], px + cos(a) * r, pz + sin(a) * r, a, rr(0.7, 1.3), 0, -0.46 - terrain(px + cos(a) * r, pz + sin(a) * r)); } glow(px, 1.4 - terrain(px, pz), pz, '#7fffa0', 5, 1); }
  // Yarık adası: boşlukta asılı kırık bir avlu
  for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, x = ISLE[0] + cos(a) * 14.4, z = ISLE[1] + sin(a) * 14.4; if (sin(a) < 0.55) add(pillar(1 + (i * 5 % 4) * 0.9, '#6a4a9a'), x, z, a, 1.1, 0.8); else add([['rock', [0.5, i], '#4f4568', [0, 0.1, 0]]], x, z, a, 1.2, 0.5); if (i % 3 === 0) { const X = ISLE[0] + cos(a) * 17.5, Z = ISLE[1] + sin(a) * 17.5; add(crys('#9a6bff', '#dcc8ff', 1.3), X, Z, a, 1.5, 0, -1 - terrain(X, Z)); glow(X, 0.8 - terrain(X, Z), Z, '#9a5cff', 8); } }
  add([['tor', [4.6, 0.09, 48], '#9a6bff', [0, 0.12, 0], [1.571, 0, 0], 1, 1.9], ['tor', [3.7, 0.05, 40], '#c9a4ff', [0, 0.12, 0], [1.571, 0, 0], 1, 1.9], ...Array.from({ length: 6 }, (_, i) => ['box', [0.07, 0.05, 7.4], '#7a4fd0', [0, 0.1, 0], [0, i * 1.047, 0], 1, 1.7])], ISLE[0], ISLE[1]);
  // Muhafız Tapınağı
  const [ax, az, ar] = ARENA; for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI + 0.2, x = ax + cos(a) * (ar - 1.6), z = az + sin(a) * (ar - 1.6); if (abs(x - ax) < 4 && z > az) continue; add(pillar(1.4 + (i * 7 % 5) * 0.7), x, z, a, 1.15, 0.85); }
  for (const [x, z] of [[108, -158], [114, -150], [96, -168], [138, -158], [146, -166], [104, -178]]) add(pillar(1 + rnd() * 2.5), x, z, rr(0, 6), 1, 0.75);
  add([['gem', [1.7], '#4fe08c', [0, 3.5, 0], [0, 0, 0], [0.75, 2, 0.75], 1.7], ['gem', [1], '#c9ffdc', [0.25, 3.8, 0.6], [0, 0, 0], [0.5, 1.9, 0.5], 1.7], ['gem', [0.9], '#37c877', [1.6, 1.4, 0.4], [0, 0, -0.4], [0.6, 1.7, 0.6], 1.7], ['gem', [0.8], '#37c877', [-1.5, 1.2, 0.5], [0, 0, 0.45], [0.6, 1.7, 0.6], 1.7], ['cyl', [2.6, 3, 0.6, 20], '#8f99a1', [0, 0.2, 0]]], ax, az - ar + 3.4, 0, 1, 2.6); glow(ax, 3.4, az - ar + 4, '#38ff94', 13);
  W.gate = new T.Mesh(new T.CylinderGeometry(ar, ar, 5, 72, 1, true), new T.ShaderMaterial({ uniforms: { t: uni.t, o: { value: 1 } }, transparent: true, side: T.DoubleSide, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float t,o;varying vec2 v;void main(){float n=sin(v.x*150.+t*2.+sin(v.y*9.-t*3.)*2.)*.5+.5;gl_FragColor=vec4(mix(vec3(.2,.6,.4),vec3(.6,1.,.75),n),(.14+.3*n)*(1.-v.y)*o);}' })); W.gate.position.set(ax, 3.8, az); scene.add(W.gate);

  }
  // Sunaklar
  for (const [x, z, name] of SHRINES) {
    add([['cyl', [1.15, 1.3, 0.2, 18], ST2, [0, 0.06, 0]], ['cyl', [0.85, 0.98, 0.24, 18], ST, [0, 0.26, 0]], ['tor', [0.95, 0.05, 24], '#7fd6ff', [0, 0.2, 0], [1.571, 0, 0], 1, 2], ['cyl', [0.5, 0.66, 0.3, 14], '#b0b8c0', [0, 0.5, 0]], ...[0, 1, 2].map((i) => ['cap', [0.09, 0.75], '#b0b8c0', [cos(i * 2.094) * 0.72, 0.85, sin(i * 2.094) * 0.72], [sin(i * 2.094) * -0.35, 0, cos(i * 2.094) * 0.35]])], x, z, 0, 1, 0.95);
    const k = new T.Mesh(W.kg ??= merge([['gem', [0.34], '#5fc8ff', [0, 0, 0], [0, 0, 0], [0.75, 1.7, 0.75], 1.8], ['gem', [0.2], '#d5f3ff', [0.06, 0.08, 0.1], [0, 0, 0], [0.6, 1.5, 0.6], 1.8]]), propMat); k.position.set(x, 0, z); k.userData.y = H(x, z) + 1.5; scene.add(k); W.spin.push(k); glow(x, 1.5, z, '#3aa8ff', 3.6); W.shrines.push({ x, z, name });
  }
  // Quill'in kampı: çadır, ateş, oturduğu kütük, defter sandığı ve şal gerili ip
  if (!V) { const [qx, qz] = QKAMP, tn = taken.length; add(tent('#4c6a78', '#36505e'), qx - 2.6, qz - 2.8, 0.75, 1.05, 1.85); fire(qx + 2.5, qz + 1.5, 0.8); add([['cyl', [0.24, 0.27, 1.7, 10], '#6b4a30', [0, 0.24, 0], [0, 0, 1.571]], ['cyl', [0.2, 0.2, 1.72, 10], '#c99b62', [0, 0.24, 0], [0, 0, 1.571]]], qx - 0.2, qz - 1.25, 0.8, 1, 0);
    add([['box', [0.95, 0.5, 0.6], '#6f4a2c', [0, 0.25, 0]], ['box', [1.02, 0.08, 0.66], '#8a5e38', [0, 0.52, 0]], ['box', [0.34, 0.07, 0.26], '#7a2f3a', [-0.2, 0.6, 0.02], [0, 0.3, 0]], ['box', [0.3, 0.07, 0.24], '#2f5a7a', [-0.19, 0.67, 0], [0, -0.2, 0]], ['box', [0.32, 0.03, 0.42], '#f2e6c8', [0.24, 0.58, 0], [0, 0.15, 0]], ['cone', [0.02, 0.3, 5], '#f6f2ea', [0.36, 0.72, -0.1], [0.3, 0, -0.5]]], qx + 1.7, qz - 1.9, -0.6, 1, 0.55);
    add([-1.5, 1.5].map((x) => ['cyl', [0.05, 0.07, 2, 6], WD, [x, 0.95, 0]]).concat([['cyl', [0.015, 0.015, 3, 4], '#d8c8a0', [0, 1.8, 0], [0, 0, 1.571]], ['box', [0.7, 0.85, 0.03], '#8a3f4a', [-0.55, 1.4, 0]], ['box', [0.55, 0.6, 0.03], '#c9a24a', [0.5, 1.5, 0]]]), qx - 4.4, qz + 1.6, 1.4, 1, 0.3);
    add([...[0, 2.09, 4.19].map((a) => ['cyl', [0.03, 0.04, 1.75, 5], WD, [cos(a) * 0.42, 0.78, sin(a) * 0.42], [-sin(a) * 0.5, 0, cos(a) * 0.5]]), ['ball', [0.2, 12], '#3a3f46', [0, 0.92, 0], [0, 0, 0], [1, 0.85, 1]], ['cyl', [0.03, 0.05, 0.24, 7], '#3a3f46', [0.24, 0.97, 0], [0, 0, -0.9]], ['cyl', [0.012, 0.012, 0.5, 4], '#59616c', [0, 1.3, 0]]], qx + 2.5, qz + 1.5); taken.length = tn; }
  for (const b of cells.values()) { const m = new T.Mesh(b.geo(), propMat); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; duran(m); UF.duz(m, 0.008); scene.add(m); W.cells.push([m, b.cx, b.cz, 24]); } cells.clear(); // ham köşe listeleri bellekte kalmasın

  // ---------- Bitki örtüsü ----------
  const geos = floraGeos(), TR = { oak: [0.95, 1.55, 0.36], oak2: [0.9, 1.4, 0.38], birch: [0.9, 1.35, 0.26], autumn: [0.95, 1.5, 0.36], blossom: [0.9, 1.25, 0.32], pine: [0.95, 1.6, 0.32], pine2: [0.9, 1.5, 0.3], dark: [1, 1.6, 0.4], dead: [0.8, 1.4, 0.32], bush: [0.8, 1.5, 0], bushD: [0.8, 1.5, 0], fern: [0.9, 1.6, 0], rock: [0.6, 1.3, 0.75], rock2: [0.7, 1.4, 1.1], mush: [0.4, 0.95, 0], mushB: [0.4, 0.95, 0], log: [0.8, 1.2, 0.6], stump: [0.8, 1.3, 0.5], saz: [0.9, 1.35, 0], camk: [0.7, 1.7, 0.7] };
  const BK = 20; W.BK = BK; for (const k in geos) W.scat[k] = new Map(); const o = new T.Object3D(), camps = CAMPS.map((c) => [c[4], c[5]]), clear = [[0, 9, 6], [1.5, -5, 4.5], [9.5, 11, 5], [3.4, 20.4, 5], ...(V ? [] : [[ARENA[0], ARENA[1], ARENA[2] + 2], [118, -58, 14], [-104, -86, 9], [20, 154, 8], [146, 156, 8], [0, 20, 9], [24, 38, 8], [-63, 48, 9], [-129, 154, 3], [24, 2, 8]]), ...ELITES.map((e) => [e[2], e[3], 8]), HELL, [...BOARD, 3], [...PORTAL, 4], [ISLE[0], ISLE[1], 40], ...[...QUESTS, ...SIDES].filter((q) => !q.kita === !V).flatMap((q) => (q.pts || []).map((p) => [...p, 2.4])), ...(V ? ADA.filter((_, i) => i === 1 || i === 4 || i === 6).map(([x, z, r]) => [x, z, r + 1]) : [])]; o.rotation.order = 'YXZ';
  const TK = new Map(); for (const t of taken) { const k = hk(floor(t[0] / 8), floor(t[1] / 8)); (TK.get(k) || TK.set(k, []).get(k)).push(t); }
  for (let z = O + 6; z < O + N - 6; z += 3.1) for (let x = O + 6; x < O + N - 6; x += 3.1) {
    const X = x + rr(-1.4, 1.4), Z = z + rr(-1.4, 1.4), b = border(X, Z); if (b > 24) continue; const h = terrain(X, Z); if (h < (V && X < -70 && Z > 5 && Z < 122 ? -0.98 : 0.05)) continue; const w = weights(X, Z); let td = 0; for (let i = 0; i < ZONES.length; i++) td += w[i] * ZONES[i].td * 1.15;
    // Kümeler: noise açıklıklar ve sık korular oluşturur; sırtlar ve sınır sık ormanla kaplanır
    const cl = ss(noise(X * 0.62 + 40, Z * 0.62), -0.45, 0.6), rg = bil(ridD, M2, C2, X, Z), edge = b > 1; let dn = td * (0.08 + cl * 0.72); if (edge) dn = max(dn, 0.5); else if (b > -4 || rg < 2) dn = max(dn, 0.2); if (camps.some((c) => hypot(X - c[0], Z - c[1]) < 6.5)) dn *= 0.3; if (rnd() > dn) continue;
    if (roadDist(X, Z) < 2.9 || clear.some((c) => hypot(X - c[0], Z - c[1]) < c[2]) || BRIDGES.some((q) => abs(X - q[0]) < 13 && abs(Z - q[1]) < 5) || SHRINES.some((q) => hypot(X - q[0], Z - q[1]) < 3.5)) continue;
    let bad = false; const ci = floor(X / 8), cj = floor(Z / 8); for (let j = cj - 1; j <= cj + 1 && !bad; j++) for (let i = ci - 1; i <= ci + 1 && !bad; i++) bad = (TK.get(hk(i, j)) || []).some((t) => hypot(X - t[0], Z - t[1]) < t[2]); if (bad) continue;
    let pick = rnd(), q = 0; while (q < ZONES.length - 1 && (pick -= w[q]) > 0) q++; const tr = ZONES[q].tr; let s = 0; for (const k in tr) s += tr[k]; s *= rnd(); let k; for (k in tr) if ((s -= tr[k]) <= 0) break;
    const [lo, hi, r] = TR[k], sc = rr(lo, hi); o.position.set(X, h - 0.08, Z); o.rotation.set(rr(-0.05, 0.05), rnd() * 6.283, rr(-0.05, 0.05)); o.scale.set(sc, sc * rr(0.9, 1.15), sc); o.updateMatrix(); const c = rr(0.82, 1.12);
    if (V ? (k !== 'saz' && k !== 'fern' && bosluk(X, Z) > -1.6) || (k === 'saz' && h > 0.5 && rnd() < 0.7) : hypot(X - QKAMP[0], Z - QKAMP[1]) < 7.5) continue; const key = hk(floor(X / BK), floor(Z / BK)), B = W.scat[k]; (B.get(key) || B.set(key, []).get(key)).push([o.matrix.toArray(), [c * rr(0.94, 1.06), c, c * rr(0.92, 1.05)], X, Z]); if (r && b < WALK + 2) solid(X, Z, r * sc);
  }
  W.inst = {}; W.kinds = Object.keys(geos);
  for (const k of W.kinds) {
    const [g, leaf] = geos[k], m = new T.InstancedMesh(g, leaf ? leafMat : instMat, 128), u = g.userData; m.setColorAt(0, new T.Color(1, 1, 1)); m.count = 0; m.frustumCulled = false; m.castShadow = k !== 'fern'; m.receiveShadow = !leaf; m.near = 0;
    m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.instanceColor.setUsage(T.DynamicDrawUsage);
    // Gölge geçişinde yalnızca gölge alanındaki örnekler ve seyrek yaprak dizini çizilir
    m.onBeforeShadow = () => { m.all = m.count; m.count = m.near; if (u.lite) g.setDrawRange(u.full, u.lite); }; m.onAfterShadow = () => { m.count = m.all; if (u.lite) g.setDrawRange(0, u.full); };
    if (m.castShadow) { duran(m); if (!leaf) m.customDepthMaterial = topluGolge; } scene.add(m); W.inst[k] = m;
  }
  W.gk = 1; W.grass = [grassField(maps, 9000, 'grass'), grassField(maps, 2600, 'flower')]; for (const g of W.grass) scene.add(g); W.maps = maps;
  // Nesnelerin dibindeki yumuşak karartma zemin rengine işlenir; oyun sırasında ek maliyeti yoktur
  const col = maps.col, blot = (x, z, r, a) => { for (let j = max(0, floor(z - r - O)); j <= min(N - 1, z + r - O); j++) for (let i = max(0, floor(x - r - O)); i <= min(N - 1, x + r - O); i++) { const d = hypot(O + i - x, O + j - z) / r; if (d >= 1) continue; const k = (j * N + i) * 4, v = 1 - a * (1 - d * d); col[k] *= v; col[k + 1] *= v; col[k + 2] *= v; } };
  const agac = []; for (const [x, z, r, q] of taken) if (!q) { blot(x, z, r + 0.5, 0.12); agac.push([x, z, min(3.4, r * 1.15), min(1.6, max(0.12, (r - 1.4) * 0.8)), 0.45]); } for (const k of W.kinds) { const t = TR[k], buyuk = !/^(bush|fern|rock|mush|log|stump|camk|saz|dead)/.test(k); for (const L of W.scat[k].values()) for (const q of L) { const s = q[0][0] === undefined ? 1 : hypot(q[0][0], q[0][2]); blot(q[2], q[3], t[2] ? 2.1 : 1.3, 0.1); agac.push([q[2], q[3], s * (buyuk ? 2.5 : t[2] ? t[2] * 2 : 1), t[2] ? t[2] * s : 0, k === 'saz' ? 0.2 : buyuk ? 0.62 : 0.5]); } }
  pisir({ O, N, yol: ROAD, agac, kutu: WALLS });
  return W;
}
// Su yüzeyi yalnız görünen alanda su varsa çizilir: haritanın su altı kalan 8 metrelik kareleri bir kez çıkarılır
const SB = 8, SN = Math.ceil(N / SB);
function suVar(W, x, z, V, R) {
  if (!W.su) { W.su = []; const h = W.maps.h16; for (let j = 0; j < SN; j++) for (let i = 0; i < SN; i++) { let v = false; for (let b = j * SB; !v && b < min(N, j * SB + SB + 1); b++) for (let a = i * SB; !v && a < min(N, i * SB + SB + 1); a++) v = T.DataUtils.fromHalfFloat(h[(b * N + a) * 4]) < -0.4; if (v) W.su.push([O + (i + 0.5) * SB, O + (j + 0.5) * SB]); } }
  const r = SB / 2 + 2, uc = -O - 4; if (abs(x) + R > uc || abs(z) + V.far > uc) return true; for (const [a, b] of W.su) if (abs(a - x) < R + r && b - z < V.near + r && z - b < V.far + r) return true; return false;
}
// Görünen alanı izler. V: { d: kamera uzaklığı, w: yarım genişlik oranı, far, near }
// Ağaç ve kaya tamponları kare başına en çok iki tür yenilenir; harita ilerlerken yükleme tek kareye yığılmaz.
export function stream(W, x, z, V, force) {
  const R = (V.d + V.far) * V.w + 6;
  for (let i = 0; i < W.cells.length; i++) { const q = W.cells[i], m = q[0], cx = q[1], cz = q[2], r = q[3], g = abs(cx - x) < R + r && cz - z < V.near + r && z - cz < V.far + r; if (g !== m.visible) { m.visible = g; if (m.castShadow) W.sv++; } }
  cimen.value = W.gk > 0 ? 1 : 0; for (const g of W.grass) { const u = g.userData, q = V.g, sx = q ? q[2] : min(64, 2 * ((V.d + V.far * 0.7) * V.w + 1.5)), sz = q ? q[2] : V.far + V.near + 3; u.dim.set(sx, sz); u.ctr.set(q ? q[0] : x, q ? q[1] : z - (V.far - V.near) / 2); if (W.gk > 0) grassCull(g, W.maps, floor(min(u.N, sx * sz * (u.cicek ? 2.1 : 8.6), W.sparse ? u.N * 0.12 : 1e9) * W.gk), q || V.all ? null : { x, z, d: V.d, w: V.w }, KAR.v); else g.visible = false; }
  W.water.position.set(Math.round(x), -0.5, Math.round(z - 12)); if (force || W.sux == null || abs(x - W.sux) + abs(z - W.suz) > 0.8 || W.suf !== V.far) { W.sux = x; W.suz = z; W.suf = V.far; W.water.visible = suVar(W, x, z, V, R); } for (const g of W.glows) g.visible = abs(g.position.x - x) < R && z - g.position.z < V.far + 5 && g.position.z - z < V.near + 5;
  if (force || W.sx == null || hypot(x - W.sx, z - W.sz) > 2.5) { if (force || W.sx == null || hypot(x - W.sx, z - W.sz) > 7) W.todo = 99; else W.todo = W.kinds.length; W.sx = x; W.sz = z; W.at ??= 0;
    let mg = 0; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const a = min(N - 1, max(0, floor(x + i * R / 4 - O))), b = min(N - 1, max(0, floor(z + (V.near - V.far) / 2 + j * (V.far + V.near) / 8 - O))), k = (b * N + a) * 4; mg = max(mg, T.DataUtils.fromHalfFloat(W.maps.h16[k + 1]), T.DataUtils.fromHalfFloat(W.maps.h16[k + 2])); } W.sparse = mg < 0.12; }
  const is = W.todo; for (let c = W.todo > 90 ? W.kinds.length : min(2, W.todo); c > 0; c--) { fill(W, W.kinds[W.at = (W.at + 1) % W.kinds.length], x, z, V); W.todo--; } if (W.todo > 60) W.todo = 0; if (is && !W.todo) W.sv++; // duran gölgeler yenilensin
}
const far2 = [];
function fill(W, k, x, z, V) {
  const m = W.inst[k], a = m.instanceMatrix.array, c = m.instanceColor.array, B = W.BK, M = 8, F = V.far + M, Nr = V.near + M, R = (V.d + F) * V.w + M; let n = 0; far2.length = 0;
  const i0 = floor((x - R) / B), i1 = floor((x + R) / B), j0 = floor((z - F) / B), j1 = floor((z + Nr) / B), put = (q) => { if (n < 128) { a.set(q[0], n * 16); c.set(q[1], n * 3); n++; } };
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const L = W.scat[k].get(hk(i, j)); if (L) for (const q of L) { const dz = z - q[3], dx = abs(q[2] - x); if (dz > F || dz < -Nr || dx > (V.d + max(0, dz)) * V.w + M) continue; if (dx < 25 && abs(dz) < 25) put(q); else far2.push(q); } }
  m.near = n; for (const q of far2) put(q); m.count = n; m.visible = n > 0; if (!n) return;
  m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, n * 16); m.instanceColor.clearUpdateRanges(); m.instanceColor.addUpdateRange(0, n * 3); m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true;
}
export function glowSprite(color, size) {
  if (!glowSprite.tex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.8)'); g.addColorStop(0.3, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); glowSprite.tex = new T.CanvasTexture(c); }
  const s = new T.Sprite(new T.SpriteMaterial({ map: glowSprite.tex, color, blending: T.AdditiveBlending, depthWrite: false, fog: false, opacity: 0.75 })); s.scale.setScalar(size); return s;
}
