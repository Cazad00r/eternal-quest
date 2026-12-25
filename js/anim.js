// Yürüyüşler: her karakter ve yaratık türünün kendi adımı, duruşu ve bekleyişi vardır.
// Bacaklar dört evreli bir döngü izler (basış, orta duruş, itiş, salınım) ve en alçak ayak hep yere değer.
import { tavir } from './tavir.js';

const { sin, cos, abs, min, max, PI } = Math;
const P2 = PI * 2, fr = (v) => v - Math.floor(v), ez = (q) => q * q * (3 - 2 * q);
const mixv = (a, b, k) => a + (b - a) * k;
// [evre, uyluk (eksi: öne), diz]. A adım genişliği, K diz kaldırma
const LEG = [[0, -1, 0.1], [0.14, -0.72, 0.3], [0.32, 0.05, 0.16], [0.5, 0.95, 0.2], [0.62, 0.72, 0.75], [0.74, -0.1, 1], [0.88, -1.02, 0.5], [1, -1, 0.1]];
function leg(f, A, K) { f = fr(f); let i = 0; while (f > LEG[i + 1][0]) i++; const a = LEG[i], b = LEG[i + 1], q = ez((f - a[0]) / (b[0] - a[0])); return [mixv(a[1], b[1], q) * A, 0.06 + mixv(a[2], b[2], q) * K]; }

// A adım açısı, K diz, L öne eğim, tw gövde dönüşü, roll yana salınım, arm kol salınımı, up zıplama, cad: metre başına evre çarpanı
export const GAIT = {
  bandit: { A: 0.62, K: 1.25, L: 0.26, tw: 0.24, roll: 0.05, arm: 0.6, up: 0.03, cad: 1, low: 0.3 },
  archer: { A: 0.58, K: 1.3, L: 0.16, tw: 0.12, roll: 0.02, arm: 0.45, up: 0.035, cad: 1.05 },
  scout: { A: 0.75, K: 1.6, L: 0.42, tw: 0.3, roll: 0.12, arm: 0.95, up: 0.09, cad: 0.95, low: 0.25 },
  guard: { A: 0.6, K: 1, L: 0.14, tw: 0.12, roll: 0.13, arm: 0.35, up: 0.02, cad: 1.05, shield: 1 },
  shaman: { A: 0.45, K: 0.8, L: 0.24, tw: 0.1, roll: 0.09, arm: 0.3, up: 0.02, cad: 1.05, staff: 1 },
  chief: { A: 0.55, K: 1, L: 0.12, tw: 0.3, roll: 0.17, arm: 0.6, up: 0.02, cad: 0.95 },
  skel: { A: 0.55, K: 1.1, L: 0.1, tw: 0.3, roll: 0.1, arm: 0.5, up: 0.02, cad: 1.05, jerk: 1, shield: 1 },
  skelm: { A: 0.4, K: 0.7, L: 0.2, tw: 0.12, roll: 0.06, arm: 0.25, up: 0.01, cad: 1.1, jerk: 1, staff: 1 },
  drowned: { A: 0.42, K: 0.75, L: 0.34, tw: 0.24, roll: 0.16, arm: 0.2, up: 0, cad: 1.05, limp: 1, reach: 1 },
  witch: { A: 0.36, K: 0.7, L: 0.32, tw: 0.08, roll: 0.05, arm: 0.2, up: 0.015, cad: 1.15, staff: 1 },
  shadow: { A: 0.78, K: 1.5, L: 0.62, tw: 0.1, roll: 0.02, arm: 0, up: 0.03, cad: 0.95, back: 1, low: 0.45 },
  imp: { A: 0.72, K: 1.7, L: 0.5, tw: 0.3, roll: 0.1, arm: 0.9, up: 0.13, cad: 0.9, claw: 1, low: 0.35 },
  lord: { A: 0.5, K: 0.9, L: 0.1, tw: 0.2, roll: 0.08, arm: 0.45, up: 0.01, cad: 0.95 },
  cehennem: { A: 0.5, K: 0.95, L: 0.1, tw: 0.16, roll: 0.09, arm: 0.45, up: 0, cad: 0.95, pole: 1 },
  echo: { A: 0.55, K: 1, L: 0.16, tw: 0.16, roll: 0.04, arm: 0.5, up: 0.015, cad: 0.95 },
  shroom: { A: 0.7, K: 0.5, L: 0.05, tw: 0.35, roll: 0.24, arm: 0.6, up: 0.12, cad: 0.9, wad: 1 },
  golem: { A: 0.5, K: 0.75, L: 0.14, tw: 0.26, roll: 0.13, arm: 0.6, up: 0, cad: 0.95 },
  root: { A: 0.42, K: 0.6, L: 0.12, tw: 0.2, roll: 0.15, arm: 0.4, up: 0, cad: 0.95 },
  npc: { A: 0.42, K: 0.8, L: 0.05, tw: 0.12, roll: 0.03, arm: 0.5, up: 0.01, cad: 1.1 },
};
GAIT.iceg = GAIT.golem; GAIT.kardev = { ...GAIT.golem, K: 0.62, roll: 0.11 }; GAIT.warden = { ...GAIT.golem, K: 0.65, roll: 0.1 }; GAIT.boss = GAIT.root;
const Q4 = { // dört ayaklılar: koşuda dörtnala, yavaşken çapraz adım
  kangal: { A: 0.7, K: 0.95, gal: 1, pitch: 0.1, head: 0.14, tail: 0.12 }, wolf: { A: 0.75, K: 1, gal: 1, pitch: 0.12, head: 0.18, tail: 0.25 }, frostw: { A: 0.8, K: 1, gal: 1, pitch: 0.13, head: 0.16, tail: 0.2 }, alpha: { A: 0.72, K: 0.95, gal: 1, pitch: 0.1, head: 0.2, tail: 0.15 },
  boar: { A: 0.6, K: 0.9, gal: 0, pitch: 0.05, head: 0.3, tail: 0.6 }, stag: { A: 0.72, K: 1.1, gal: 1, pitch: 0.09, head: 0.1, tail: 0.2 }, at: { A: 0.74, K: 1.05, gal: 1, pitch: 0.075, head: 0.12, tail: 0.22 },
};
// Kökten kalçaya ve dize gerçek ölçüler; kayma olmasın diye adım sıklığı bacak boyundan hesaplanır
const dim = (r) => (r.dim ??= r.quad ? { u: abs(r.foreR.position.y) || 0.2 } : { u: abs(r.shinR?.position.y || 0.4) });
export function cadence(k, r, m) {
  const s = r.root.scale.x, h = r.hip * s; if (r.slug) return 5 / s; if (r.wing || r.fly) return 1; if (r.hop) return 2.4 / s; if (r.crawl) return 3.6 / s; if (r.quad) return 1.05 / (h * sin((Q4[k] || Q4.wolf).A * mixv(0.5, 1, m)) * ((Q4[k] || Q4.wolf).gal && m > 0.6 ? 1.35 : 1));
  const g = GAIT[k] || GAIT.npc; return (1.2 * g.cad) / (h * sin(g.A * mixv(0.55, 1, m)));
}
// İki ayaklı: basan ayağın yerden yüksekliği sıfır kalacak gövde yüksekliği
const drop = (r, L) => { if (r.sole) return stand(r, L); const u = dim(r).u, f = r.hip - u; return max(u * cos(L.legR[0]) + f * cos(L.legR[0] + L.shinR[0]), u * cos(L.legL[0]) + f * cos(L.legL[0] + L.shinL[0])) - r.hip; };
// Ayak bileği olan modelde en alçak taban hesaplanır: açılar henüz uygulanmamış duruştan okunur
function stand(r, L) {
  const { up, toe, heel } = r.sole; let q = -9;
  for (const [S, i] of [['R', 0], ['L', 1]]) { const l = L['leg' + S], a = l[0], b = a + L['shin' + S][0], p = L.phi?.[i] || 0, n = r['shin' + S].position, f = r['foot' + S].position; q = max(q, (n.z * sin(a) - n.y * cos(a) + f.z * sin(b) - f.y * cos(b)) * cos(l[2] || 0) + up * cos(p) + (p > 0 ? toe * sin(p) : heel * sin(-p))); }
  return q - r.hip;
}
export function biped(k, r, w, m, t, seed) {
  const g = GAIT[k] || GAIT.npc; let f = w / P2; if (g.jerk) f = mixv(f, Math.round(f * 9) / 9, 0.55); const A = g.A * mixv(0.55, 1, m) * min(1, m * 3), K = g.K * mixv(0.55, 1, m) * min(1, m * 3), c = sin(f * P2), c2 = cos(f * P2), low = (g.low || 0), st = 1 - min(1, m * 2.5), br = sin(t * 1.9 + seed * 3);
  const a = leg(f, A, K), b = leg(f + 0.5 + (g.limp ? 0.08 : 0), A * (g.limp ? 0.45 : 1), K * (g.limp ? 0.25 : 1));
  // Çömelik duruş: diz bükük, kalça alçak
  const legs = { legR: [a[0] - low * 0.55 + st * (-0.08), 0, -0.05 - st * 0.07], legL: [b[0] - low * 0.55 + st * 0.14, 0, 0.05 + st * 0.07], shinR: [a[1] + low * 0.95 + st * 0.06], shinL: [b[1] + low * 0.95 + st * 0.05] };
  { const q = min(1, m * 3), h = (o) => at(RUN, f + o, 0, 0, q)[2]; legs.phi = [h(0), h(0.5)]; }
  const sw = -c2 * g.arm * min(1, m * 1.4), L = g.L * mixv(0.35, 1, m) + low * 0.25 * st;
  const p = { torso: [L + br * 0.025 * st + abs(c) * 0.03 * m, c2 * g.tw * m, c * g.roll * m * 0.5], head: [-L * 0.75 - br * 0.02 * st, -c2 * g.tw * 0.7 * m + st * sin(t * 0.5 + seed) * 0.32, -c * g.roll * m * 0.5], armR: [-0.15 - sw, 0, -0.18 - br * 0.03 * st], armL: [-0.15 + sw, 0, 0.18 + br * 0.03 * st], foreR: [-0.35 - m * 0.55 - max(0, sw) * 0.4], foreL: [-0.35 - m * 0.55 + min(0, sw) * 0.4], weapon: [0.35] };
  if (g.shield) { p.armL = [-0.95 + c * 0.05 * m, -0.75, 0.12]; p.foreL = [-0.55]; } if (g.staff) { const pl = sin(f * P2) * 0.22 * m; p.armR = [-0.75 + pl, 0, -0.22]; p.foreR = [-0.45]; p.weapon = [1.2 - 0.0]; }
  // Asa dik taşınır, her adımda yere vurulur
  if (g.pole) { p.armR = [-0.62 + c * 0.1 * m, 0.1, -0.3]; p.foreR = [-0.95 - abs(c) * 0.12 * m]; p.weapon = [-1.57 - p.armR[0] - p.foreR[0] - L, 0]; }
  if (g.reach) { p.armL = [-1.15 + c * 0.12 * m + br * 0.08, 0.1, 0.1]; p.foreL = [-0.3]; p.head = [-0.1, 0.1 + c2 * 0.12 * m, 0.28 + br * 0.05]; p.armR = [0.1 - sw * 0.5, 0, -0.2]; }
  if (g.back) { p.armR = [mixv(-0.25, 0.95, m) + c * 0.06, 0, mixv(-0.25, -0.42, m)]; p.armL = [mixv(-0.4, 0.95, m) - c * 0.06, 0, mixv(0.25, 0.42, m)]; p.foreR = [-0.25]; p.foreL = [-0.25]; }
  if (g.claw) { const q = br * 0.12 * st; p.armR = [-0.55 - sw + q, 0, -0.5]; p.armL = [-0.55 + sw - q, 0, 0.5]; p.foreR = [-1]; p.foreL = [-1]; }
  if (g.wad) { p.armR = [-0.2, 0, -0.6 - c * 0.45 * m - br * 0.1 * st]; p.armL = [-0.2, 0, 0.6 - c * 0.45 * m + br * 0.1 * st]; p.head = [0, 0, -c * 0.12 * m + sin(t * 1.3 + seed) * 0.06 * st]; }
  if (r.heavy) { p.armR[2] = -0.2 - max(0, c) * 0.1 * m; p.armL[2] = 0.2 + max(0, -c) * 0.1 * m; }
  // Taşıdığı silah koşarken gövdeden uzakta, namlusu geride ve dışarıda durur
  const blade = !g.staff && !g.pole && !g.claw && !g.reach && !r.heavy; if (blade) { const th = mixv(0.55, 2.62, min(1, m * 1.5)); p.weapon = [th - p.armR[0] - p.foreR[0] - p.torso[0], -0.28]; p.armR[2] = -0.3 - 0.08 * m; }
  const by = drop(r, legs) * 0.96 + g.up * m * abs(sin(f * P2 + 0.9)) - (g.wad ? 0 : 0.0);
  return { p, legs, by, rx: 0, rz: c * g.roll * m, foot: fr(f * 2) };
}
export function quad(k, r, w, m, t, seed) {
  const g = Q4[k] || Q4.wolf, f = w / P2, gal = g.gal ? ez(max(0, min(1, (m - 0.55) / 0.3))) : 0, A = g.A * mixv(0.45, 1, m) * min(1, m * 3), K = g.K * mixv(0.5, 1, m) * min(1, m * 3), st = 1 - min(1, m * 2.5), c = sin(f * P2), c2 = cos(f * P2), br = sin(t * 2 + seed * 3);
  const ph = { armR: mixv(0, 0.5, gal), armL: mixv(0.5, 0.62, gal), legR: mixv(0.5, 0, gal), legL: mixv(0, 0.1, gal) }, L = {}; for (const n in ph) { const q = leg(f + ph[n], A, K), F = n[0] === 'a'; L[n] = [q[0] + (F ? 0 : 0.04)]; L[(F ? 'fore' : 'shin') + n[3]] = [F ? 0.08 + q[1] * 0.95 : -0.1 - q[1] * 0.8]; }
  const p = { torso: [br * 0.012 * st, c2 * 0.07 * m * (1 - gal), 0], head: [0.05 + m * 0.12 + sin(f * P2 * (gal > 0.5 ? 1 : 2)) * g.head * m * 0.6 + (st > 0.5 ? max(0, sin(t * 0.45 + seed * 2)) * 0.45 * st : 0), st * sin(t * 0.6 + seed) * 0.35], tail: [0.2 - m * 0.25 + c * g.tail * m, sin(t * (k === 'boar' ? 9 : 3.5) + seed) * (0.35 - m * 0.15)] };
  return { p, legs: L, by: (gal * 0.1 * max(0, sin(f * P2 + 2.4)) + (1 - gal) * 0.035 * abs(sin(f * P2 * 1))) * m * (r.hip / 0.6) - 0.02 * m, rx: gal * g.pitch * sin(f * P2 + 0.6) * m, rz: (1 - gal) * c * 0.04 * m, foot: fr(f * 2) };
}
// Sıçrayan: yere çömelir, havada uzanır, konunca yaylanır
export function hopper(k, r, w, m, t, seed) {
  const f = fr(w / P2), br = sin(t * 2.4 + seed), air = f < 0.62 ? sin(f / 0.62 * PI) : 0, land = f >= 0.62 ? sin((f - 0.62) / 0.38 * PI) : 0, q = min(1, m * 2);
  const ex = f < 0.62 ? cos(f / 0.62 * PI) : 0, p = { torso: [(-ex * 0.28 + land * 0.12) * q, 0, 0], head: [(ex * 0.2) * q + br * 0.05 * (1 - q), (1 - q) * sin(t * 0.7 + seed) * 0.2] };
  return { p, legs: { armR: [(-air * 0.9 + land * 0.35) * q], armL: [(-air * 0.9 + land * 0.35) * q], foreR: [air * 0.5 * q], foreL: [air * 0.5 * q], legR: [(air * 1.25 - land * 0.45) * q], legL: [(air * 1.25 - land * 0.45) * q], shinR: [(air * 0.7 + land * 0.3) * q], shinL: [(air * 0.7 + land * 0.3) * q] }, by: (air * 0.55 - land * 0.09) * q * 1 + br * 0.012 * (1 - q), rx: 0, rz: 0, sq: 1 + (land * -0.12 + air * 0.05) * q + br * 0.02 * (1 - q), foot: f >= 0.62 ? 0 : 0.5 };
}
export function slug(k, r, w, m, t, seed) {
  const s = (o) => sin(w - o), b = sin(t * 1.6 + seed), q = 0.35 + m * 0.65;
  return { p: { head: [-0.28 + s(0) * 0.22 * m + b * 0.1, s(0) * 0.32 * q + sin(t * 0.8 + seed) * 0.25 * (1 - m)], torso: [0.1 * s(0.8) * m, s(1.1) * 0.22 * q], tail: [-0.1 * s(1.6) * m, -s(2) * 0.42 * q], tail2: [0.12 * s(2.4) * m + 0.08, -s(3) * 0.55 * q] }, legs: {}, by: abs(sin(w * 0.5)) * 0.05 * m, rx: 0, rz: 0, sz: 1 + sin(w * 2) * 0.09 * m, foot: 0.5 };
}
export function flyer(k, r, w, m, t, seed) {
  if (r.wing) { const f = t * (8.5 + m * 6) + seed, u = sin(f), v = sin(f - 0.9); return { p: { torso: [0.12 + m * 0.42, 0, sin(t * 2.3 + seed) * 0.12], head: [-0.08 - m * 0.32], armR: [0, 0.12 * cos(f), u * 0.95 + 0.05], armL: [0, -0.12 * cos(f), -u * 0.95 - 0.05], foreR: [0, 0, v * 0.65 - 0.15], foreL: [0, 0, -v * 0.65 + 0.15] }, legs: {}, by: -u * 0.1 + sin(t * 1.7 + seed) * 0.12, rx: 0, rz: sin(t * 1.3 + seed) * 0.08, foot: 0.5 }; }
  const b = sin(t * 1.5 + seed), a = sin(t * 2.6 + seed * 2);
  return { p: { torso: [0.08 + m * 0.38 + a * 0.04, sin(t * 0.9 + seed) * 0.16, a * 0.05], head: [-m * 0.3 + b * 0.08, sin(t * 0.7 + seed) * 0.3 * (1 - m)], armR: [-0.35 + m * 0.75 + b * 0.18, 0, -0.35 - a * 0.14], armL: [-0.35 + m * 0.75 - b * 0.18, 0, 0.35 - a * 0.14], foreR: [-0.55 + a * 0.15], foreL: [-0.55 - a * 0.15] }, legs: {}, by: (r.fly || 0) + b * 0.12, rx: m * 0.08, rz: a * 0.04, foot: 0.5 };
}
// Çok bacaklı: bacaklar iki takım hâlinde kalkar, yengeç gövdesini sallar
export function crawl(k, r, w, m, t, seed, fall, pre) {
  const n = r.legs.length / 2, br = sin(t * 2 + seed), cr = k === 'crab';
  for (const [u, d, i] of r.legs) { const side = i >= n ? 1 : -1, grp = (i % n + (side > 0 ? 1 : 0)) % 2, f = w + grp * PI + (i % n) * 0.35, lift = max(0, cos(f)), sw = sin(f); u.userData.t = [fall > 0.3 ? -0.9 : -lift * 0.5 * m + (pre ? -0.2 : 0) + br * 0.025 * (1 - m), sw * (cr ? 0.42 : 0.5) * m * side, 0]; d.userData.t = [fall > 0.3 ? 1.5 : lift * 0.42 * m, 0, 0]; }
  return { p: { torso: [br * 0.03 + sin(w * 2) * 0.035 * m, sin(w) * 0.06 * m, (cr ? 0.1 : 0.05) * sin(w) * m] }, legs: {}, by: abs(sin(w)) * 0.045 * m + br * 0.012 * (1 - m), rx: 0, rz: 0, foot: fr(w / PI) };
}
export const gait = (k, r, w, m, t, seed, fall, pre) => (r.crawl ? crawl : r.slug ? slug : r.wing || r.fly ? flyer : r.hop ? hopper : r.quad ? quad : biped)(k, r, w, m, t, seed, fall, pre);

// ---------- Kahraman ----------
// Evre tabloları: [evre, uyluk, diz, taban eğimi]. Taban eğimi yere göredir (eksi: burun kalkık, artı: topuk kalkık).
// Yürüyüş: topukla basar, yükü dize alır, bacağın üstünden geçer, parmak ucuyla iter. Koşuda uçuş evresi vardır.
const MARCH = [[0, -1, 0.08, -0.3], [0.11, -0.8, 0.34, 0], [0.3, -0.06, 0.12, 0], [0.42, 0.44, 0.08, 0.12], [0.52, 0.82, 0.24, 0.55], [0.62, 0.62, 0.72, 0.85], [0.74, -0.28, 1, 0.42], [0.87, -1.04, 0.52, -0.05], [0.95, -1.08, 0.12, -0.28], [1, -1, 0.08, -0.3]];
const RUN = [[0, -1, 0.1, -0.12], [0.14, -0.72, 0.3, 0], [0.32, 0.05, 0.16, 0.06], [0.5, 0.95, 0.2, 0.7], [0.62, 0.72, 0.75, 1], [0.74, -0.1, 1, 0.75], [0.88, -1.02, 0.5, 0.1], [1, -1, 0.1, -0.12]];
function at(T, f, A, K, F) { f = fr(f); let i = 0; while (f > T[i + 1][0]) i++; const a = T[i], b = T[i + 1], u = (f - a[0]) / (b[0] - a[0]), q = u * 0.4 + ez(u) * 0.6; return [mixv(a[1], b[1], q) * A, 0.07 + mixv(a[2], b[2], q) * K, mixv(a[3], b[3], q) * F]; }
// Hız (m/sn) ile koşu payı ve adım sıklığı. Zırhlı savaşçı 5 metreye kadar yürür, ancak daha hızlıyken koşar
export const runK = (v) => ez(max(0, min(1, (v - 5) / 1.5)));
// Karakterin kendi adımı: uyluk açısı ve bacak boyundan bir turda aldığı yol çıkar, adım sıklığı ona uyar ve taban yerde kaymaz
const genis = (V, m) => mixv(0.3, V.A, min(1, m)) * max(1, min(1.26, m));
const yol = (r, V, m) => { const u = -r.shinR.position.y, f = r.len.shinR, A = genis(V, m), K = V.K * mixv(0.72, 1, min(1, m)), z = (e) => { const a = at(MARCH, e, A, K, 1); return u * sin(-a[0]) - f * sin(a[0] + a[1]); }; return max(0.2, z(0.03) - z(0.5)); };
export const pace = (v, r) => { if (r?.beden) return P2 * v / r.beden.tur(max(0.3, v)); const V = r && tavir(r), y = V && r.len?.shinR ? min(2.2, max(0.3, v * 0.45 / yol(r, V, v / 3.5))) : min(2.15, 0.36 + v * 0.36); return P2 * mixv(y, (1.8 + min(9, v) * 1.5) / P2, runK(v)); };
const mix3 = (a, b, k) => [0, 1, 2].map((i) => mixv(a[i] || 0, b[i] || 0, k));
// w evre (bir tur iki adım), m hareket miktarı (1: tam yürüyüş), still bekleyiş payı, rn koşu payı. Silahın taşınışı tavir.js, tut içindedir
export function heroGait(r, w, m, t, still, rn = 0) {
  const V = tavir(r), f = w / P2, on = min(1, m * 3), c = sin(f * P2), c2 = cos(f * P2), br = sin(t * V.nef), q = min(1, m), yr = 1 - rn;
  // Bacaklar: iki yürüyüş biçimi arasında yumuşak geçiş
  const side = (o) => { const a = at(MARCH, f + o, genis(V, m) * on, V.K * mixv(0.72, 1, q) * on, on); if (V.burun && a[2] < 0) a[2] *= -0.7; if (rn < 0.01) return a; const b = at(RUN, f + o, 0.66 * on, 1.35 * on * mixv(1, V.K, 0.4), on); return a.map((v, i) => mixv(v, b[i], rn)); }, a = side(0), b = side(0.5);
  // Beklerken bacaklar kendi duruşunda, dizler gevşek; ağırlık bir ayaktan ötekine yavaşça kayar
  const sh = sin(t * 0.42) * still * V.kay, D = V.dur, wide = V.ac * yr * q, cok = V.cok * (1 - rn * 0.6) * mixv(0.55, 1, q), yuk = V.yuk * q * yr * max(0, cos((f - 0.1) * 2 * P2)) ** 2, uc = V.uc * mixv(0.5, 1, still);
  const tr = 0.06 * m + cok * 0.55 + yuk * 0.5, sr = 0.04 * m + cok * 0.95 + yuk;
  const legs = { legR: [a[0] - tr + D[0] * still, -uc, -0.03 - D[2] * still - wide - sh * 0.03], legL: [b[0] - tr + D[1] * still, uc, 0.03 + D[2] * still + wide - sh * 0.03], shinR: [a[1] + sr + (D[3] - sh * 0.05) * still], shinL: [b[1] + sr + (D[4] + sh * 0.05) * still], phi: [a[2], b[2]] };
  // Yürüyüş: omuzlar bacakların tersine döner, ağırlık basan ayağın üstüne yatar. Ne kadar döneceği karakterin tavrıdır
  const eg = 0.03 + V.eg * mixv(0.45, 1, q), tw = V.tw * m;
  const p = {
    torso: [eg + abs(c2) * 0.035 * m + yuk * 0.2 + br * 0.02 * still, c2 * tw + D[5] * still, c * V.yat * m + sh * 0.02], head: [-eg * 0.9 + 0.02 - abs(c2) * 0.02 * m - br * 0.015 + V.cene, -c2 * tw * 0.88 - D[5] * 0.8 * still, -c * V.yat * 0.8 * m + V.bas],
    armR: [mixv(-0.1, 0.12, q) + c2 * 0.24 * m, 0, -0.3], foreR: [mixv(-0.62, -0.38, q)], armL: [mixv(-0.45, -0.42, q) - c2 * 0.2 * m - br * 0.02 * still, -0.25 + 0.08 * q, 0.24 + V.omz * 0.5], foreL: [mixv(-0.72, -0.98, q) + c2 * 0.06 * m], shield: [0, 0, 0], cape: [0.08 + m * 0.3 + sin(t * 4 + w) * 0.05 * (0.4 + m)],
  };
  if (rn > 0.01) { const R = { torso: [0.24 + V.eg * 0.8 + abs(c) * 0.04, c2 * (0.12 + V.tw * 0.5), c * 0.05], head: [-0.2 - V.eg * 0.3 + V.cene * 0.5, -c2 * (0.1 + V.tw * 0.45), -c * 0.04 + V.bas], armL: [-0.7 - c2 * 0.34, -0.25, 0.24], foreL: [-0.95], cape: [0.72 + sin(t * 7 + w) * 0.08] }; for (const n in R) p[n] = mix3(p[n], R[n], rn); }
  // up: tabanın yerden kalktığı uçuş, sx: gövdenin basan ayağa kayması, rz: leğenin yatması
  return { p, legs, up: (rn * 0.035 + V.zip * q * yr) * abs(sin(f * P2 + 0.9)), sx: -c * V.sx * q * (1 - rn * 0.5) - sh * 0.035, rz: c * V.kal * m, by: drop(r, legs) * 0.985 };
}
