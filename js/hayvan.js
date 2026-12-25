// Çevredeki küçük hayvanlar: yerde yem arayan serçeler, tavşanlar, çiçeklerin üstünde kelebekler, arılar ve su kıyısında yusufçuklar.
// Oyuncunun çevresinde belirir, yaklaşınca kaçar, uzakta kalınca yer değiştirir. Modeller evcil.js ile arkada iner.
import { H, blocked, terrain, roadDist } from './world.js';
import * as A from './audio.js';
import { G } from './game.js';
import * as GQ from './grafik.js';
import * as EC from './evcil.js';
import { ekranda } from './suru.js';
import * as D from './data.js';

const { sin, cos, hypot, random, min, max, atan2, PI, exp } = Math, rnd = (a, b) => a + random() * (b - a), angD = (a, b) => atan2(sin(a - b), cos(a - b));
const NB = 7, NR = 3, OK = { koy: 1, cayir: 1, orman: 1, kurt: 1, gol: 1, mantar: 1, tapinak: 1, goblin: 1, kaya: 1, mezar: 1 }, KIS = { buz: 1 };
// Uçan böcekler: [tür, ölçek]. Kelebeklerin beş türü ayrı kanat deseni taşır
const BOCEK = [['kel1', 1], ['kel4', 1], ['kel2', 1.05], ['kel5', 1], ['kel3', 1.1], ['kel1', 0.85], ['ari', 1], ['ari', 0.9], ['yusuf', 1], ['yusuf', 0.9]];
const HV = { serce: [], tavsan: [] }; let birds = [], hares = [], flies = [], nest = null, nextB = 2, nextR = 4;
export function init(sc) { EC.init(sc); }
// Havuz: her türden gerektiği kadar gövde kurulur, sonra yeniden kullanılır
const al = (k, i, sc) => (HV[k][i] ??= EC.yap(k, sc)), sakla = (k) => { for (const q of HV[k]) EC.goster(q, false); };
const land = (d0, d1, r = 0.7) => { for (let n = 0; n < 24; n++) { const a = rnd(0, 6.283), d = rnd(d0, d1), x = G.P.x + cos(a) * d, z = G.P.z + sin(a) * d; if (!blocked(x, z, r) && terrain(x, z) > 0 && hypot(x, z) > 9) return [x, z]; } return null; };
const quiet = (x, z) => !G.enemies.some((e) => e.k !== 'dummy' && e.st !== 'dead' && hypot(e.x - x, e.z - z) < 8);
// Kuşlar yolu ve çıplak toprağı sever: orada otun içinde kaybolmazlar
const open = () => { let b = null; for (let i = 0; i < 6; i++) { const q = land(11, 17); if (q && (!b || roadDist(...q) < roadDist(...b))) b = q; } return b; };
function flock() { const q = open(); if (!q || !quiet(...q)) return false; nest = { x: q[0], z: q[1], up: false }; birds = Array.from({ length: 4 + (random() * (NB - 3) | 0) }, () => ({ x: q[0] + rnd(-1.7, 1.7), z: q[1] + rnd(-1.4, 1.4), y: 0, d: rnd(0, 6.28), t: rnd(0, 3), p: rnd(0, 6), s: 0, v: rnd(5.4, 7), del: rnd(0, 0.35), h: 0, ad: '' })); return true; }
function scare() { if (nest.up) return; nest.up = true; A.play('kanat', nest.x, nest.z); const a = atan2(nest.x - G.P.x, nest.z - G.P.z); for (const b of birds) { b.s = 1; b.t = -b.del; b.d = a + rnd(-0.7, 0.7); } }
export function update(dt) {
  EC.update(dt); const P = G.P, zone = G.zone?.id, day = (G.gok?.n ?? 0) < 0.5 && (G.gok?.rain ?? 0) < 0.3, field = !G.run && GQ.at('canli') > 0 && OK[zone] && G.mode === 'play';
  // Serçeler: yerde seker, eşinir; yaklaşınca ya da dövüş başlayınca havalanır
  if (!nest) { if (field && day && EC.hazir('serce') && (nextB -= dt) <= 0) nextB = flock() ? 0 : 3; }
  else {
    const d = hypot(P.x - nest.x, P.z - nest.z); if (d < (P.at ? 9 : 5.6) || (G.calm < 1 && d < 11)) scare(); let alive = 0;
    birds.forEach((b, i) => {
      const q = al('serce', i, 1.5), r = q.rig.root; b.t += dt; let v = 0;
      if (!b.s) { if (b.t > 2.4) { b.t = rnd(-2.6, 1.6); b.g = b.d + rnd(-1.6, 1.6); b.ad = random() < 0.7 ? 'yem' : random() < 0.3 ? 'es' : ''; } v = b.t > 1.6 ? 0.5 : 0; if (v) { b.d += angD(b.g ?? b.d, b.d) * min(1, dt * 7); b.x += sin(b.d) * v * dt; b.z += cos(b.d) * v * dt; } }
      else if (b.t > 0) { const k = min(1, b.t * 1.6); b.x += sin(b.d) * b.v * k * dt; b.z += cos(b.d) * b.v * k * dt; b.y += (2.7 - b.t * 0.12) * k * dt; b.d += sin(b.p + b.t) * dt * 0.35; }
      if (b.y > 10) return EC.goster(q, false); alive++; EC.goster(q, true, d > 14); r.position.set(b.x, H(b.x, b.z) + b.y, b.z); r.rotation.set(b.s && b.t > 0 ? -0.32 : 0, b.d, b.s ? sin(b.p + b.t) * 0.2 : 0);
      if (ekranda(r.position)) q.rig.canli.koylu(dt, { v, klip: b.s && b.t > -0.1 ? 'uc' : v ? '' : b.ad });
    });
    if (!alive || d > 34) { nest = null; sakla('serce'); nextB = rnd(14, 34); }
  }
  // Tavşanlar: otlar, kulak kabartır, zikzakla kaçar
  if (!hares.length) { if ((field || KIS[zone]) && EC.hazir('tavsan') && !(hypot(P.x, P.z) < 20) && (nextR -= dt) <= 0) { const q = land(12, 17, 0.5); nextR = 5; if (q && quiet(...q) && roadDist(...q) > 2.5) hares = Array.from({ length: 1 + (random() * NR | 0) }, () => ({ x: q[0] + rnd(-1.5, 1.5), z: q[1] + rnd(-1.5, 1.5), d: rnd(0, 6.28), t: rnd(-2, 0), run: 0, v: 0, s: rnd(0.85, 1.1), w: !!KIS[zone], ad: '' })); } }
  else {
    let far = true; hares.forEach((r, i) => {
      const q = al('tavsan', i, r.s), R = q.rig.root, d = hypot(P.x - r.x, P.z - r.z); if (d < 28) far = false; if (d < 6.2 || (r.run > 0 && d < 13)) { if (r.run <= 0) r.d = atan2(r.x - P.x, r.z - P.z); r.run = 1.1; } r.run -= dt; r.t += dt; let v = 0;
      if (r.run > 0) { r.p = (r.p || 0) + dt * 3.4; const tx = r.x + sin(r.d) * 1.3, tz = r.z + cos(r.d) * 1.3; if (blocked(tx, tz, 0.4) || terrain(tx, tz) < 0) r.d += dt * 9 + 0.3; r.d += sin(r.p * 1.7) * dt * 1.6; v = 7.2; r.ad = ''; }
      else if (r.t > 1.1) { r.t = rnd(-6, -1.5); r.ad = random() < 0.5 ? 'bak' : ''; } else if (r.t > 0) { if (!r.don) { r.don = 1; r.g = r.d + rnd(-1.3, 1.3); } r.d += angD(r.g, r.d) * min(1, dt * 5); v = 0.8; r.ad = ''; } else r.don = 0;
      r.v += (v - r.v) * (1 - exp(-8 * dt)); r.x += sin(r.d) * r.v * dt; r.z += cos(r.d) * r.v * dt; EC.goster(q, true, d > 16); q.rig.mmat.color.setRGB(...(r.w ? [2.1, 2.4, 2.9] : [1, 1, 1])); R.position.set(r.x, H(r.x, r.z), r.z); R.rotation.y = r.d; if (ekranda(R.position)) q.rig.canli.koylu(dt, { v: r.v, klip: r.v > 0.2 ? '' : r.ad });
    }); if (far) { hares = []; sakla('tavsan'); nextR = rnd(8, 22); }
  }
  // Böcekler: gündüz, çiçekli bölgelerde. Kelebek arada bir konar, yusufçuk su kıyısında durur ve ok gibi yer değiştirir
  if (!flies.length && BOCEK.every((q) => EC.hazir(q[0]))) flies = BOCEK.map(([k, s]) => ({ q: EC.yap(k, s * 1.15), k, x: 0, y: 1, z: 0, hx: 0, hz: 0, t: rnd(0, 9), on: false, kon: 0, bk: rnd(4, 14) }));
  const bf = field && day && zone !== 'goblin' && zone !== 'kaya' && zone !== 'mezar', su = hypot(P.x - D.LAKE[0], P.z - D.LAKE[1]) < D.LAKE[2] + 16;
  for (const f of flies) {
    const r = f.q.rig.root, yusuf = f.k === 'yusuf', ari = f.k === 'ari', izin = bf && (!yusuf || su); f.t += dt; if (!f.on || hypot(f.hx - P.x, f.hz - P.z) > 19) { const p = izin && land(f.on ? 12 : 4, 17, 0.2); if (!p) { if (!izin || !f.on) { f.on = false; EC.goster(f.q, false); } continue; } [f.hx, f.hz] = p; f.on = true; f.x = f.hx; f.z = f.hz; f.kon = 0; }
    const d = hypot(P.x - f.x, P.z - f.z); let klip = 'dur', tx, ty, tz, hiz = 1.5;
    if (f.kon > 0) { f.kon -= dt; if (d < 2.2) f.kon = 0; } else if (!ari && (f.bk -= dt) <= 0) { f.bk = rnd(9, 22); f.kon = rnd(3, 6.5); f.kx = f.x; f.kz = f.z; }
    if (f.kon > 0) { tx = f.kx; tz = f.kz; ty = H(tx, tz) + 0.05; if (f.y - ty < 0.06) klip = 'kon'; }
    else if (yusuf) { if ((f.dt = (f.dt || 0) - dt) <= 0) { f.dt = rnd(0.7, 2.2); f.ax = f.hx + rnd(-2.4, 2.4); f.az = f.hz + rnd(-2.4, 2.4); f.ay = rnd(0.5, 1.3); } tx = f.ax; tz = f.az; ty = H(tx, tz) + f.ay + sin(f.t * 5) * 0.02; hiz = 5; }
    else { const a = f.t * (ari ? 0.8 : 0.55); tx = f.hx + sin(a * 1.3 + f.t * 0.21) * 1.7; tz = f.hz + cos(a) * 1.5; ty = H(tx, tz) + (ari ? 0.55 : 0.8) + sin(f.t * 1.9) * 0.28 + sin(f.t * 7) * 0.05; if (!ari && sin(f.t * 1.9) < -0.75) klip = 'sz'; }
    const k = 1 - exp(-hiz * 2 * dt), dx = (tx - f.x) * k, dz = (tz - f.z) * k; f.x += dx; f.y += (ty - f.y) * k; f.z += dz; if (hypot(dx, dz) > 0.002) f.d = (f.d || 0) + angD(atan2(dx, dz), f.d || 0) * min(1, dt * 8);
    EC.goster(f.q, d < 26, d > 7); r.position.set(f.x, f.y, f.z); r.rotation.set(klip === 'kon' ? 0 : -0.18, f.d || 0, klip === 'kon' ? 0 : sin(f.t * 2.3) * 0.18); if (ekranda(r.position)) f.q.rig.canli.koylu(dt, { klip });
  }
}
export const state = () => ({ birds, nest, hares, flies });
