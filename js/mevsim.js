// Mevsimler ve hava olayları: kar örtüsü, fırtınada yatan ağaçlar, yıldırım ve yalnız kendi havasında çıkan yaratıklar.
// Yağışın kendisi gun.js'te durur; burası mevsimi, rüzgârı, örtüyü ve olayları yönetir.
import { V } from './yer.js';
import * as T from '../vendor/three.module.min.js';
import * as D from './data.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import * as GN from './gun.js';
import * as EL from './element.js';
import * as YB from './yilbasi.js';
import { uni } from './models.js';
import { H, KAR, blocked, terrain, zoneAt } from './world.js';
import { G, settings, guardian, hurt, sleep } from './game.js';
import { yildirim } from './sinif.js';

const { min, max, hypot, sin, cos, random } = Math, rnd = (a, b) => a + random() * (b - a);
export const AD = ['Kış', 'İlkbahar', 'Yaz', 'Sonbahar'], IC = ['snow', 'bloom', 'summer', 'autumn'];
const YAZI = ['Köye kar indi. Kar yağarken kurtlar yaklaşır, tipide bir dev yürür.', 'Karlar eriyor, dallar yeşeriyor.', 'Hava ısındı. Yaz fırtınaları ani olur, açıkta durma.', 'Yapraklar döndü. Yağmur ve rüzgâr sık uğrar.'];
export const GUN = 2, FP = [0.4, 0.3, 0.5, 0.45]; // bir mevsim kaç gün sürer; yağış gelince fırtınaya dönme payı
export const M = { k: 0, kar: 0, rz: 0, own: null };
const Q = []; // gecikmeli gök gürültüleri: [kalan süre, güç]
let bolt = 8, near = 26, spawn = 12, fall = null, flick = 0, last = '';

/** Bir noktadaki kar örtüsü, 0..1. Kül Vadisi ile yarık kar tutmaz, zirve hep karlıdır */
export function kar(x, z) { if (V) return M.kar; if (hypot(x + 108, z + 178) < 50) return 1; return hypot(x - 142, z - 150) < 58 || hypot(x - 196, z + 200) < 48 ? 0 : M.kar; }
/** Ayarlardaki seçim: 0 doğal akış, 1-4 sabit mevsim */
const mevsimi = () => (settings.mevsim > 0 ? settings.mevsim - 1 : YB.acik() ? 0 : (G.S?.mev?.k ?? 0)), secim = () => (V ? mevsimi() || 2 : mevsimi()); // Vaelmoor ılıktır, kışı yazla geçer
export const durum = () => { const W = GN.now, k = M.k === 0 || G.zone?.id === 'buz'; return W.fir > 0.5 ? (k ? ['storm', 'Tipi'] : ['storm', 'Fırtına']) : W.kar > 0.15 ? ['snow', 'Kar yağıyor'] : W.rain > 0.15 ? ['rain', 'Yağmur'] : null; };
// Yaratığın havası sürüyor mu
const surer = (h) => (h === 'kar' ? GN.now.kar > 0.3 : h === 'tipi' ? GN.now.kar > 0.3 && GN.now.fir > 0.3 : h === 'yagmur' ? GN.now.rain > 0.25 : GN.now.rain > 0.25 && GN.now.fir > 0.3);

export function update(dt) {
  const S = G.S, W = GN.now, P = G.P, play = G.mode === 'play'; if (!S) return; const m = (S.mev ??= { k: 0, d: 0 });
  if (play && (m.d += dt / GN.DAY) >= GUN) { m.d = 0; m.k = (m.k + 1) % 4; }
  const k = secim(), snap = M.own !== S || (G.mode === 'title' && M.k !== k); if (k !== M.k && !snap && play) { UI.banner(AD[k], V ? 'Deniz de mevsimle renk değiştirdi.' : YAZI[k]); A.play('zone'); } M.k = k;
  // Kışın örtü lekelidir, yağdıkça kapanır; başka mevsimde erir
  const kis = k === 0, hedef = kis ? (W.kar > 0.25 ? 1 : 0.62) : 0; M.kar = snap ? hedef : M.kar + max(-dt * (kis ? 0.0025 : 0.03), min(dt * 0.02, hedef - M.kar)); KAR.v = M.kar;
  M.rz = snap ? 0 : M.rz + ((play ? W.fir : 0) - M.rz) * min(1, dt * 0.5); M.own = S;
  const v = uni.mv.value, g = (a, b) => (snap ? b : a + (b - a) * min(1, dt * 0.25)); v.x = M.kar; v.y = M.rz; v.z = g(v.z, k === 3 ? 1 : k === 2 ? 0.12 : kis ? 0.35 : 0); v.w = g(v.w, k === 1 ? 1 : 0);
  // Şimşek parıltısı: iki yumuşak nabız
  if (flick > 0) { flick = max(0, flick - dt); const t = 0.5 - flick; W.sim = max(0, 1 - Math.abs(t - 0.07) / 0.07, 0.55 * (1 - Math.abs(t - 0.27) / 0.16)); } else W.sim = 0;
  for (let i = Q.length; i--;) if ((Q[i][0] -= dt) <= 0) { A.play('gok', P.x + rnd(-9, 9), P.z - 6); Q.splice(i, 1); }
  if (!play) return;
  if (fall) dusur(dt);
  if (W.fir > 0.6 && G.zone?.id !== 'yarik') {
    if ((bolt -= dt) <= 0) { bolt = kis ? rnd(14, 26) : rnd(4.5, 11); const a = rnd(-0.9, 0.9), r = rnd(13, 21); cak(P.x + sin(a) * r, P.z - cos(a) * r, 0.5 + r / 40); }
    if (!kis && !fall && (near -= dt) <= 0) { near = rnd(20, 36); hedefle(P); }
  }
  // Tipide yerden savrulan kar
  if (W.kar > 0.4 && W.fir > 0.4 && random() < dt * 9 * W.fir) G.fx.puff(P.x + rnd(-15, 9), 0.25, P.z + rnd(-13, 7), '#f2f7ff', 1, 3.5, 0.7, 0.05, 1.5, 0.22);
  yarat(dt, P, W);
}
const cak = (x, z, t) => { yildirim(x, z); flick = 0.5; Q.push([t]); };
// Yakına düşen yıldırım: önce yer uyarır, yarım nefes sonra vurur. Yaratıkları da çarpar
function hedefle(P) {
  if (P.state === 'dead' || G.run || G.ev || G.big || G.tut || P.fish || ['koy', 'buz', 'kul'].includes(G.zone?.id)) return; const e = G.enemies.find((o) => o.st !== 'dead' && o.k !== 'dummy' && hypot(o.x - P.x, o.z - P.z) < 9), a = rnd(0, 6.28), x = e ? e.x : P.x + cos(a) * rnd(1, 3), z = e ? e.z : P.z + sin(a) * rnd(1, 3);
  fall = { x, z, t: 1.35 }; G.fx.warn({ kind: 'circle', x, z, r: 2.4, dur: 1.35 }); A.play('warn', x, z); if (!G.S.seen?.yild) { (G.S.seen ??= {}).yild = 1; UI.toast('Yıldırım düşecek! Çemberden çık, yaratıkları içinde bırak.', 3600); }
}
function dusur(dt) {
  fall.t -= dt; if (random() < dt * 24) G.fx.spark(fall.x + rnd(-2, 2), 0.2, fall.z + rnd(-2, 2), '#ffe9a0', 1, 0.6, 0.12, 2, 0.4, -4); if (fall.t > 0) return; const { x, z } = fall, P = G.P; fall = null; cak(x, z, 0.12); G.shake = max(G.shake, 0.1);
  for (const e of [...G.enemies]) if (e.st !== 'dead' && e.k !== 'dummy' && hypot(e.x - x, e.z - z) < 2.4 + e.c.r) { EL.carp(e, G.ST.atk * 1.6, e.isl > 0); EL.dot(e, G.ST.atk * 1.6 * (e.isl > 0 ? 1.4 : 1), '#ffe27a'); }
  if (hypot(P.x - x, P.z - z) < 2.4) hurt(P.max * 0.13, x, z, null, 'fire');
}

// ---------- Havanın yaratıkları ----------
function yarat(dt, P, W) {
  if (V) return; // bu yaratıklar yalnız Asterra'da yaşar
  for (const e of G.mobs) if (e.hava && e.st !== 'dead') { const d = hypot(e.x - P.x, e.z - P.z); if (d > 46 || (!surer(e.hava) && e.st !== 'chase' && e.st !== 'wind' && e.st !== 'act' && (e.git = (e.git || 0) + dt) > (d > 12 ? 1 : 6))) { if (e.rig) { G.fx.puff(e.x, 0.8, e.z, e.hava === 'yagmur' ? '#9fc4d4' : '#eef6ff', 12, 1.6, 1.3, 0.5, 0.9); sleep(e); } e.st = 'dead'; e.t = 9; e.out = true; } }
  if ((spawn -= dt) > 0) return; spawn = 9; if (P.state === 'dead' || G.run || G.ev || G.big || G.tut || G.bk?.s || G.gt?.s || P.fish || ['koy', 'kul', 'yarik', 'tapinak'].includes(G.zone?.id) || hypot(P.x, P.z) < 34) return;
  const L = G.mobs.filter((e) => e.hava && e.st !== 'dead'), h = W.kar > 0.4 ? (W.fir > 0.5 && G.S.lvl >= D.HAVA.kardev[1] && !L.some((e) => e.k === 'kardev') && last !== 'kardev' ? 'tipi' : 'kar') : W.rain > 0.35 ? (W.fir > 0.5 && G.S.lvl >= D.HAVA.firtina[1] && random() < 0.65 ? 'firtina' : 'yagmur') : null;
  if (!h || L.length > 3 || (h !== 'tipi' && G.enemies.length > 22) || G.S.lvl < 2) return; const kind = { kar: 'karkurt', tipi: 'kardev', yagmur: 'yagmurcu', firtina: 'firtina' }[h], n = h === 'tipi' ? 1 : h === 'kar' ? 3 : 2, p = yer(P, h === 'tipi' ? 2.2 : 1.2); if (!p) return;
  const z = zoneAt(p[0], p[1]), [a, b] = (z.lvl.match(/\d+/g) || [2, 6]).map(Number), lvl = max(D.HAVA[kind][1], min(max(G.S.lvl, a), (b || a) + 3)); last = kind; spawn = h === 'tipi' ? 40 : 26;
  for (let i = 0; i < n; i++) { const q = i * 2.2, x = p[0] + sin(q) * 1.8 * (i > 0), y = p[1] + cos(q) * 1.8 * (i > 0); if (blocked(x, y, 0.8)) continue; guardian(kind, lvl + (kind === 'kardev' ? 1 : 0), x, y, { hava: h, dir: rnd(0, 6) }); }
  if (!G.S.kc[kind] && !(G.S.seen ??= {})[kind]) { G.S.seen[kind] = 1; UI.toast(`${D.ENEMIES[kind].name} yaklaşıyor. ${D.HAVA[kind][0]} ortaya çıkar.`, 3600); }
}
function yer(P, r) { for (let i = 0; i < 24; i++) { const a = rnd(0, 6.28), d = rnd(15, 21), x = P.x + sin(a) * d, z = P.z + cos(a) * d; if (!blocked(x, z, r) && terrain(x, z) > -0.2 && hypot(x, z) > 38 && Math.abs(x) < 215 && Math.abs(z) < 215) return [x, z]; } return null; }
// Kapalı havada gök bölgenin renginden ayrılır: karda soluk mavi, fırtınada kurşuni
const KG = new T.Color('#b3c6d8'), FG = new T.Color('#75848f'), GG = new T.Color('#c9b48c');
export const gok = (z, o) => { const W = GN.now, q = G.zone?.id; o.copy(z); if (q === 'yarik' || q === 'kul') return o; if (q !== 'buz') o.lerp(KG, max(M.kar * 0.55, W.kar * 0.8)); if (M.k === 3) o.lerp(GG, 0.3); return o.lerp(FG, max(W.rain * 0.35, W.fir * (W.kar > 0.1 ? 0.25 : 0.7))); };
export const temizle = () => { fall = null; Q.length = 0; flick = 0; last = ''; };
/** Denemeler için */
export const zorla = (w, f = 0) => { Object.assign(GN.now, { want: w, fw: f, next: 200, [M.k === 0 ? 'kar' : 'rain']: w, fir: f }); };
