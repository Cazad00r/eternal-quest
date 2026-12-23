// Çevredeki küçük hayvanlar: yerde yem arayan kuşlar, tavşanlar, çiçeklerin üstünde kelebekler. Yaklaşınca kaçarlar.
// Hepsi birkaç örnekli çizimden oluşur; oyuncunun çevresinde belirir, uzakta kalınca yer değiştirir.
import * as T from '../vendor/three.module.min.js';
import { merge } from './geo.js';
import { instMat } from './models.js';
import { H, blocked, terrain, roadDist } from './world.js';
import * as A from './audio.js';
import { G } from './game.js';
import * as GQ from './grafik.js';

const { sin, cos, hypot, random, min, max, atan2, PI, abs } = Math, rnd = (a, b) => a + random() * (b - a);
const NB = 7, NR = 3, NK = 6, OK = { koy: 1, cayir: 1, orman: 1, kurt: 1, gol: 1, mantar: 1, tapinak: 1, goblin: 1, kaya: 1, mezar: 1 }, KIS = { buz: 1 };
const o = new T.Object3D(), w = new T.Object3D(), m4 = new T.Matrix4(), c = new T.Color();
let body, wing, hare, kel, birds = [], hares = [], flies = [], nest = null, nextB = 2, nextR = 4;
const inst = (sc, parts, n, sh) => { const m = new T.InstancedMesh(merge(parts), instMat, n); m.frustumCulled = false; m.castShadow = sh; m.instanceMatrix.setUsage(T.DynamicDrawUsage); for (let i = 0; i < n; i++) m.setColorAt(i, c.set('#ffffff')); m.count = 0; m.visible = false; sc.add(m); return m; };
export function init(sc) {
  body = inst(sc, [['ball', [0.1, 10], '#3b3f4a', [0, 0.12, 0], [0.25, 0, 0], [0.8, 0.78, 1.45]], ['ball', [0.062, 9], '#2c2f38', [0, 0.215, 0.12]], ['cone', [0.02, 0.07, 5], '#d9a03c', [0, 0.205, 0.2], [1.571, 0, 0]], ['box', [0.09, 0.015, 0.16], '#2c2f38', [0, 0.125, -0.2], [0.15, 0, 0]], ['cyl', [0.007, 0.007, 0.08, 4], '#c98a3a', [0.03, 0.03, 0]], ['cyl', [0.007, 0.007, 0.08, 4], '#c98a3a', [-0.03, 0.03, 0]]], NB, true);
  wing = inst(sc, [['box', [0.24, 0.014, 0.13], '#454a57', [0.13, 0, 0]], ['box', [0.14, 0.012, 0.09], '#272a33', [0.29, 0, -0.03], [0, 0.3, 0]]], NB * 2, false);
  hare = inst(sc, [['ball', [0.17, 12], '#8d7455', [0, 0.2, -0.04], [0, 0, 0], [0.82, 0.86, 1.3]], ['ball', [0.13, 11], '#8d7455', [0, 0.17, -0.17], [0, 0, 0], [1.05, 1, 1]], ['ball', [0.095, 11], '#977d5d', [0, 0.32, 0.17], [0, 0, 0], [0.85, 0.9, 1.15]], ['ball', [0.05, 8], '#efe8da', [0, 0.2, -0.32]], ['ball', [0.05, 9], '#7f684b', [0.035, 0.47, 0.11], [-0.35, 0, -0.12], [0.5, 1.9, 0.35]], ['ball', [0.05, 9], '#7f684b', [-0.035, 0.47, 0.11], [-0.35, 0, 0.12], [0.5, 1.9, 0.35]], ['ball', [0.014, 6], '#17120d', [0.07, 0.345, 0.22]], ['ball', [0.014, 6], '#17120d', [-0.07, 0.345, 0.22]], ...[-1, 1].flatMap((s) => [['cyl', [0.025, 0.02, 0.17, 6], '#836b4d', [s * 0.06, 0.08, 0.1]], ['ball', [0.055, 8], '#7a6347', [s * 0.09, 0.05, -0.1], [0, 0, 0], [0.7, 0.6, 1.7]]])], NR, true);
  kel = inst(sc, [['ball', [0.07, 6], '#ffffff', [0.065, 0, 0.02], [0, 0, 0], [1, 0.06, 0.95]], ['ball', [0.05, 6], '#ffe9c8', [0.05, 0, -0.06], [0, 0, 0], [1, 0.06, 0.9]]], NK * 2, false);
  const C = ['#ffb03a', '#7fc4ff', '#ffffff', '#ff7f6a', '#f3e36a', '#c79bff']; for (let i = 0; i < NK; i++) { flies.push({ x: 0, z: 0, hx: 0, hz: 0, t: rnd(0, 9), on: false }); for (const j of [0, 1]) kel.setColorAt(i * 2 + j, c.set(C[i])); }
}
const land = (d0, d1, r = 0.7) => { for (let n = 0; n < 24; n++) { const a = rnd(0, 6.283), d = rnd(d0, d1), x = G.P.x + cos(a) * d, z = G.P.z + sin(a) * d; if (!blocked(x, z, r) && terrain(x, z) > 0 && hypot(x, z) > 9) return [x, z]; } return null; };
const quiet = (x, z) => !G.enemies.some((e) => e.k !== 'dummy' && e.st !== 'dead' && hypot(e.x - x, e.z - z) < 8);
const put = (m, i, ob) => { ob.updateMatrix(); m.setMatrixAt(i, ob.matrix); };
// Kuşlar yolu ve çıplak toprağı sever: orada otun içinde kaybolmazlar
const open = () => { let b = null; for (let i = 0; i < 6; i++) { const q = land(11, 17); if (q && (!b || roadDist(...q) < roadDist(...b))) b = q; } return b; };
function flock() { const q = open(); if (!q || !quiet(...q)) return false; nest = { x: q[0], z: q[1], up: false }; birds = Array.from({ length: 4 + (random() * (NB - 3) | 0) }, () => ({ x: q[0] + rnd(-1.7, 1.7), z: q[1] + rnd(-1.4, 1.4), y: 0, d: rnd(0, 6.28), t: rnd(0, 3), p: rnd(0, 6), s: 0, v: rnd(5.4, 7), del: rnd(0, 0.35) })); return true; }
function scare() { if (nest.up) return; nest.up = true; A.play('kanat', nest.x, nest.z); const a = atan2(nest.x - G.P.x, nest.z - G.P.z); for (const b of birds) { b.s = 1; b.t = -b.del; b.d = a + rnd(-0.7, 0.7); } }
export function update(dt) {
  const P = G.P, zone = G.zone?.id, day = (G.gok?.n ?? 0) < 0.5 && (G.gok?.rain ?? 0) < 0.3, field = !G.run && GQ.at('canli') > 0 && OK[zone] && G.mode === 'play';
  // Kuşlar: yerde gezinir, yaklaşınca ya da dövüş başlayınca havalanır
  if (!nest) { if (field && day && (nextB -= dt) <= 0) nextB = flock() ? 0 : 3; }
  else {
    const d = hypot(P.x - nest.x, P.z - nest.z); if (d < (P.at ? 9 : 5.6) || (G.calm < 1 && d < 11)) scare(); let alive = 0;
    birds.forEach((b, i) => {
      b.t += dt; let flap = 0.12;
      if (!b.s) { if (b.t > 1.6) { b.t = rnd(-1.5, 0.6); b.d += rnd(-1.6, 1.6); } if (b.t > 0 && b.t < 0.35) { b.x += sin(b.d) * dt * 0.9; b.z += cos(b.d) * dt * 0.9; b.y = sin(b.t / 0.35 * PI) * 0.07; } else b.y = 0; }
      else if (b.t > 0) { const k = min(1, b.t * 1.6); b.x += sin(b.d) * b.v * k * dt; b.z += cos(b.d) * b.v * k * dt; b.y += (2.7 - b.t * 0.12) * k * dt; b.d += sin(b.p + b.t) * dt * 0.35; flap = 1; }
      if (b.y > 10) return; alive++;
      o.position.set(b.x, H(b.x, b.z) + b.y, b.z); o.rotation.set(b.s ? -0.35 : b.t < 0 && b.t > -1 ? 0.55 + sin(b.t * 14) * 0.25 : 0, b.d, 0, 'YXZ'); o.scale.setScalar(1.5); put(body, alive - 1, o);
      for (const s of [0, 1]) { w.position.set(s ? -0.05 : 0.05, 0.15, 0); const f = flap > 0.5 ? sin(b.t * 26 + b.p) * 0.95 + 0.25 : -1.2; w.rotation.set(0, s ? PI : 0, 0); w.scale.setScalar(1); w.rotation.z = f; w.updateMatrix(); m4.multiplyMatrices(o.matrix, w.matrix); wing.setMatrixAt((alive - 1) * 2 + s, m4); }
    });
    body.count = alive; wing.count = alive * 2; body.instanceMatrix.needsUpdate = wing.instanceMatrix.needsUpdate = true; if (!alive || d > 34) { nest = null; body.count = wing.count = 0; nextB = rnd(14, 34); }
  }
  // Tavşanlar: otlar, kulak kabartır, zikzakla kaçar
  if (!hares.length) { if ((field || KIS[zone]) && !(hypot(P.x, P.z) < 20) && (nextR -= dt) <= 0) { const q = land(12, 17, 0.5); nextR = 5; if (q && quiet(...q) && roadDist(...q) > 2.5) hares = Array.from({ length: 1 + (random() * NR | 0) }, () => ({ x: q[0] + rnd(-1.5, 1.5), z: q[1] + rnd(-1.5, 1.5), d: rnd(0, 6.28), t: rnd(-2, 0), run: 0, p: 0, s: rnd(0.85, 1.1), w: !!KIS[zone] })); } }
  else {
    let far = true; hares.forEach((r, i) => {
      const d = hypot(P.x - r.x, P.z - r.z); if (d < 28) far = false; if (d < 6.2 || (r.run > 0 && d < 13)) { if (r.run <= 0) r.d = atan2(r.x - P.x, r.z - P.z); r.run = 1.1; } r.run -= dt; r.t += dt; let y = 0, pit = 0;
      if (r.run > 0) { r.p += dt * 3.4; const h = r.p % 1, tx = r.x + sin(r.d) * 1.3, tz = r.z + cos(r.d) * 1.3; if (blocked(tx, tz, 0.4) || terrain(tx, tz) < 0) r.d += dt * 9 + 0.3; r.d += sin(r.p * 1.7) * dt * 1.6; r.x += sin(r.d) * 7.2 * dt; r.z += cos(r.d) * 7.2 * dt; y = sin(h * PI) * 0.26; pit = cos(h * PI) * -0.42; }
      else if (r.t > 2.2) { r.t = rnd(-3.5, 0); r.d += rnd(-1.3, 1.3); } else if (r.t > 0 && r.t < 0.4) { r.x += sin(r.d) * dt * 1.1; r.z += cos(r.d) * dt * 1.1; y = sin(r.t / 0.4 * PI) * 0.09; } else if (r.t < -1.6) pit = 0.2 + sin(r.t * 9) * 0.03;
      o.position.set(r.x, H(r.x, r.z) + y, r.z); o.rotation.set(pit, r.d, 0, 'YXZ'); o.scale.setScalar(r.s); put(hare, i, o); hare.setColorAt(i, r.w ? c.setRGB(2.1, 2.5, 3.1) : c.setRGB(1, 1, 1));
    }); hare.count = hares.length; hare.instanceMatrix.needsUpdate = hare.instanceColor.needsUpdate = true; if (far) { hares = []; hare.count = 0; nextR = rnd(8, 22); }
  }
  // Kelebekler: gündüz, çiçekli bölgelerde
  let n = 0; const bf = field && day && zone !== 'goblin' && zone !== 'kaya' && zone !== 'mezar';
  for (const f of flies) {
    f.t += dt; if (!f.on || hypot(f.hx - P.x, f.hz - P.z) > 19) { if (!bf) { f.on = false; continue; } const q = land(f.on ? 12 : 4, 17, 0.2); if (!q) continue; [f.hx, f.hz] = q; f.on = true; f.x = f.hx; f.z = f.hz; }
    const a = f.t * 0.55, x = f.hx + sin(a * 1.3 + f.t * 0.21) * 1.7, z = f.hz + cos(a) * 1.5; o.position.set(x, H(x, z) + 0.75 + sin(f.t * 1.9) * 0.3 + sin(f.t * 7) * 0.05, z); o.rotation.set(-0.35, atan2(x - f.x, z - f.z), 0, 'YXZ'); o.scale.setScalar(1.25); f.x = x; f.z = z; o.updateMatrix();
    for (const s of [0, 1]) { w.position.set(0, 0, 0); w.scale.set(s ? -1 : 1, 1, 1); w.rotation.set(0, 0, (s ? -1 : 1) * (0.35 + abs(sin(f.t * 11)) * 1.05)); w.updateMatrix(); m4.multiplyMatrices(o.matrix, w.matrix); kel.setMatrixAt(n * 2 + s, m4); } n++;
  }
  kel.count = n * 2; if (n) kel.instanceMatrix.needsUpdate = true; body.visible = wing.visible = body.count > 0; hare.visible = hare.count > 0; kel.visible = n > 0;
}
export const state = () => ({ birds, nest, hares, flies });
