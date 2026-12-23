// Silahların özel vuruşları ve savaşçının attığı oklar, büyü küreleri
import * as T from '../vendor/three.module.min.js';
import * as A from './audio.js';
import { G, foes, strike, hitEnemy, stun, heal } from './game.js';
import { H, blocked, glowSprite } from './world.js';
import { propMat } from './models.js';
import { merge } from './geo.js';
import { streak, bolt } from './serit.js';
import * as EL from './element.js';

const { sin, cos, atan2, abs, hypot, PI, min, max, random, exp } = Math, angD = (a, b) => { const d = (a - b) % (PI * 2); return d > PI ? d - PI * 2 : d < -PI ? d + PI * 2 : d; };
const at = (x, y, z) => [x, H(x, z) + y, z];

// ---------- Yakın dövüş ----------
// Düz çizgi: mızrak dürtüşü ve içinden geçen atılış. seen verilirse aynı yaratığa ikinci kez vurmaz
export function cizgi(a, x, z, dir, len, w, seen) {
  const L = [], s = sin(dir), c = cos(dir); for (const e of foes()) { if (seen?.has(e)) continue; const dx = e.x - x, dz = e.z - z, f = dx * s + dz * c, q = abs(dx * c - dz * s); if (f > -0.3 && f - e.c.r < len && q - e.c.r < w / 2) L.push([e, f]); }
  L.sort((p, q) => p[1] - q[1]).forEach(([e], n) => { seen?.add(e); hitEnemy(e, n ? { ...a, mul: a.mul * max(0.6, 1 - n * 0.14) } : a, n); }); return L.length;
}
// Vuruş anı. a: silah.js'teki vuruş
export function vur(a, col) {
  const P = G.P, fx = G.fx, s = sin(P.dir), c = cos(P.dir), big = a.fin || a.heavy; let n = 0;
  if (a.dal) {
    n = cizgi(a, P.x, P.z, P.dir, a.dal[0], a.dal[1]); const l = a.dal[0] + 0.5, y = 1.05; if (a.sap) { streak(at(P.x + s * 0.5, y, P.z + c * 0.5), at(P.x + s * l, y, P.z + c * l), col, { w: big ? 0.3 : 0.17, dur: big ? 0.26 : 0.17 }); fx.flash(P.x + s * a.dal[0], y, P.z + c * a.dal[0], col, big ? 1.8 : 1); }
    if (big) { for (const q of [-0.35, 0.35]) streak(at(P.x + c * q, 0.8, P.z - s * q), at(P.x + s * l * 0.85 + c * q, 0.9, P.z + c * l * 0.85 - s * q), col, { w: 0.09, dur: 0.22 }); fx.spark(P.x + s * 2, 0.3, P.z + c * 2, '#b9a37c', 10, 2, 0.2, 2, 0.5, 9, s * 4, c * 4); }
  } else n = strike(a);
  if (a.iki) { fx.slash(P.x, P.z, P.dir + 0.35, a.r + 0.4, 2, -1, col, 0.35, 0.9, big ? 0.6 : 0.15); fx.slash(P.x, P.z, P.dir - 0.35, a.r + 0.4, 2, 1, col, -0.35, 0.9, big ? 0.6 : 0.15); }
  else if (!a.sap) fx.slash(P.x, P.z, P.dir, a.r + (a.fin ? 0.9 : 0.55), min(6.28, a.ang + 0.6), a.dir, col, big ? 0.12 : 0.05 * a.dir, 0.95, a.fin ? 1 : a.heavy ? 0.55 : 0.12);
  if (big && !a.sap && !a.iki && !a.tur) { fx.slash(P.x, P.z, P.dir, a.r + 1, 1.7, -1, col, 0.3, 0.7, a.fin ? 0.9 : 0.4); }
  if (big && !a.dal) { const x = P.x + s * 1.6, z = P.z + c * 1.6; if (a.tur) { fx.ring(P.x, P.z, a.r + 0.8, col, 0.4); for (let i = 0; i < 6; i++) { const q = i * 1.05; fx.spark(P.x + sin(q) * a.r * 0.8, 0.15, P.z + cos(q) * a.r * 0.8, '#b9a37c', 3, 1.6, 0.24, 2, 0.5); } } else { fx.spark(x, 0.7, z, '#ff9a2a', a.fin ? 22 : 12, 4.5, 0.16, 3.2, 0.55, 6); fx.ring(x, z, 2.2, '#ffc46a'); fx.spark(x, 0.1, z, '#b9a37c', 12, 3, 0.24, 3, 0.5); fx.scar(x, z, 1.1, 2.6); } }
  // Balta bitirişi: yer, vuruşun önünde beş metre yarılır
  if (a.yar) { cizgi({ mul: a.mul * 0.4, brk: true, noen: true }, P.x + s * 2, P.z + c * 2, P.dir, 4.2, 1.7); for (let i = 0; i < 6; i++) { const d = 1.6 + i * 0.85, j = (random() - 0.5) * 0.5, x = P.x + s * d + c * j, z = P.z + c * d - s * j; fx.scar(x, z, 0.75, 4); fx.spark(x, 0.1, z, i % 2 ? '#c9a572' : '#b9a37c', 6, 1.4, 0.26, 4.2, 0.6); if (i % 2) fx.spark(x, 0.2, z, '#ffb45a', 3, 1, 0.14, 3, 0.5, 4); } A.play('slam', P.x + s * 3, P.z + c * 3); }
  // Topuz bitirişi: yer titrer, çevredekiler sendeler
  if (a.sars) { const x = P.x + s * 1.4, z = P.z + c * 1.4; for (const e of foes()) { const d = hypot(e.x - x, e.z - z) - e.c.r; if (d < a.sars && G.time - (e.hitT ?? -9) > 0.02) hitEnemy(e, { mul: a.mul * 0.45, noen: true, kir: 1 }, 2); if (d < a.sars && e.st !== 'dead' && !e.c.big && !e.c.still) stun(e, 0.9); } fx.ring(x, z, a.sars + 1, '#e0b070', 0.5); fx.scar(x, z, a.sars * 0.75, 4); fx.puff(x, 0.2, z, '#a8946c', 9, 1.3, 3, 0.5, 0.9); A.play('slam', x, z); }
  return n;
}

// ---------- Ok ve küre ----------
const okG = merge([['cyl', [0.016, 0.016, 0.86, 6], '#a07a4c', [0, 0, 0], [1.571, 0, 0]], ['cone', [0.038, 0.13, 6], '#dfe6ee', [0, 0, 0.49], [1.571, 0, 0], 1, 1], ...[0, 1, 2].map((i) => ['box', [0.01, 0.075, 0.16], '#c8452f', [sin(i * 2.09) * 0.03, cos(i * 2.09) * 0.03, -0.36], [0, 0, -i * 2.09]])]), topG = merge([['ball', [0.2, 12], '#ffffff', [0, 0, 0], [0, 0, 0], 1, 2]]);
const L = [], bos = { ok: [], kure: [] };
export const renkOf = (el) => (el ? EL.EL[el].c : '#b9a0ff');
function al(tur, col) { const m = bos[tur].pop() || (tur === 'ok' ? new T.Mesh(okG, propMat) : (() => { const g = glowSprite(col, 1.5), k = new T.Mesh(topG, propMat); g.add(k); g.material.opacity = 1; return g; })()); if (tur === 'kure') m.material.color.set(col); m.visible = true; G.scene.add(m); return m; }
// Uzaktan nişan: çubuk uzaklaşırken bile en yakın tehlikeye döner. Elle bir yaratığa bakılıyorsa o seçilir
export function nisan(reach, dir, serbest) {
  const P = G.P; let b = null, bs = 1e9; for (const e of foes()) { const d = hypot(e.x - P.x, e.z - P.z) - e.c.r; if (d > reach || (e.k === 'dummy' && d > 9)) continue; const o = abs(angD(atan2(e.x - P.x, e.z - P.z), dir)); if (serbest && o > 0.5) continue; let v = d + o * (serbest ? 9 : 2.1) - (e === G.foe ? 2.4 : 0) - (e.st === 'chase' || e.st === 'wind' || e.st === 'act' ? 2 : 0); if (e.st === 'idle' && e.aggro <= 0) v += 3; if (v < bs) { bs = v; b = e; } } return b;
}
// Tek mermi. o: { x, z, dir, tur, el, mul, v hız, r menzil, del delme, pat patlama yarıçapı, a vuruş alanları, hedef, s boy }
export function firlat(o) {
  const P = G.P, col = o.col || renkOf(o.el), m = al(o.tur, col), s = o.s || 1; if (o.tur === 'ok') { m.scale.setScalar(1.15 * s); m.rotation.set(0, o.dir, 0); } else { m.scale.set(1.5 * s, 1.5 * s, 1); m.children[0].scale.set(0.5, 0.5, 0.75); }
  const q = { m, y: 1.12, t: 0, d: 0, seen: new Set(), n: 0, x: P.x + sin(o.dir) * 0.55, z: P.z + cos(o.dir) * 0.55, ...o, col, x0: 0, z0: 0 }; q.x0 = q.x; q.z0 = q.z; q.y0 = H(q.x, q.z) + q.y; L.push(q); return q;
}
export function atis(a) {
  const P = G.P, n = a.cok || 1, el = P.el || null, big = a.fin || a.heavy, W = a.atis; for (let i = 0; i < n; i++) firlat({ tur: W, el, dir: P.dir + (i - (n - 1) / 2) * 0.12, hedef: P.tgt, r: a.r, v: W === 'ok' ? (big ? 30 : 25) : big ? 16 : 18, del: a.del || 0, pat: a.pat || 0, s: big ? 1.35 : 1, a: { mul: a.mul, fin: a.fin, heavy: a.heavy, uz: 1, elp: big ? 1 : 0.34 } });
  const x = P.x + sin(P.dir) * 0.7, z = P.z + cos(P.dir) * 0.7; if (W === 'ok') { A.play(big ? 'bowb' : 'bow'); G.fx.spark(x, 1.2, z, '#fff2d8', big ? 6 : 2, 1.2, 0.08, 0.5, 0.2, 2); } else { A.cast(el === 'ates' ? 'fire' : el === 'buz' ? 'ice' : el === 'simsek' ? 'sim' : 'buyu', P.x, P.z, true); G.fx.flash(x, 1.3, z, renkOf(el), big ? 2.4 : 1.3); }
}
function patla(q, x, z) {
  const fx = G.fx, r = q.pat, c = q.col; fx.ring(x, z, r + 0.6, c, 0.4); fx.flash(x, 0.9, z, c, r * 1.1); fx.spark(x, 0.7, z, c, 22, r * 2, 0.2, 2.6, 0.5, 5); fx.scar(x, z, r * 0.6, 3); if (q.el === 'buz') fx.shards(x, z, r * 0.8, 8, '#8fd6ff', 0.6, 0.8); if (q.el === 'ates') A.land('fire', x, z); else A.play(q.el === 'buz' ? 'iceslam' : q.el === 'simsek' ? 'zap' : 'slam', x, z); if (q.el === 'ates') EL.tutustur(x, z);
  if (q.el === 'simsek') for (let i = 0; i < 3; i++) { const a = random() * 6.28; bolt(at(x, 0.9, z), at(x + sin(a) * r, 0.2, z + cos(a) * r), '#cfe0ff', { w: 0.08 }); }
  let n = 1; for (const e of foes()) if (!q.seen.has(e) && hypot(e.x - x, e.z - z) - e.c.r < r) hitEnemy(e, { ...q.a, mul: q.a.mul * 0.6, el: q.el, noen: true, elp: q.a.elp * 0.7 }, n++);
}
export function update(dt) {
  for (const q of L) {
    q.t += dt; const e = q.hedef; if (e && e.st !== 'dead' && e.rig && !q.seen.has(e) && !q.duz) { const d = angD(atan2(e.x - q.x, e.z - q.z), q.dir); if (abs(d) < 0.7) q.dir += max(-1, min(1, d)) * min(1, dt * 9); }
    const vx = sin(q.dir) * q.v * dt, vz = cos(q.dir) * q.v * dt; q.x += vx; q.z += vz; q.d += q.v * dt; const y = H(q.x, q.z) + q.y; q.m.position.set(q.x, y, q.z); if (q.tur === 'ok') { q.m.rotation.set(0, q.dir, 0); if (random() < dt * 60) streak([q.x - vx * 5, y, q.z - vz * 5], [q.x, y, q.z], q.el ? q.col : '#fff0d0', { w: q.s > 1.2 ? 0.09 : 0.045, dur: 0.12, a: 0.7 }); } else if (random() < dt * 45) G.fx.spark(q.x, q.y, q.z, q.col, 1, 0.4, 0.24, 0.2, 0.35, 0); if (q.el && q.tur === 'ok' && random() < dt * 26) G.fx.spark(q.x, q.y, q.z, q.col, 1, 0.3, 0.16, 0.3, 0.35, 1);
    let son = q.d > q.r || blocked(q.x, q.z, 0), hit = null;
    if (!son || q.d < 1) for (const o of foes()) if (!q.seen.has(o) && hypot(o.x - q.x, o.z - q.z) < o.c.r + 0.34 + (o.c.big ? 0.2 : 0)) { hit = o; q.seen.add(o); hitEnemy(o, { ...q.a, mul: q.a.mul * (q.n ? 0.82 ** q.n : 1), el: q.el }, min(q.n, 2)); q.n++; if (q.can) heal(q.can); if (q.pat) { patla(q, o.x, o.z); son = true; } else if (q.del-- <= 0) son = true; break; }
    if (son) { if (!hit && q.pat) patla(q, q.x, q.z); else if (!hit) { A.land(q.tur === 'ok' ? 'arrow' : 'magic', q.x, q.z); G.fx.spark(q.x, q.y, q.z, q.tur === 'ok' ? '#c9b48a' : q.col, 5, 1.6, 0.12, 1, 0.3, 6); } q.dead = true; G.scene.remove(q.m); bos[q.tur].push(q.m); }
  }
  for (let i = L.length - 1; i >= 0; i--) if (L[i].dead) L.splice(i, 1);
}
export function temizle() { for (const q of L) { G.scene.remove(q.m); bos[q.tur].push(q.m); } L.length = 0; }
