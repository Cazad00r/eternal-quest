// Yılbaşı etkinliği: 20 Aralık ile 15 Ocak arasında köye kar iner, meydana ağaç kurulur, sırtında çuvalla kaçan goblinler çıkar.
// Yakalanan goblin hediye bırakır; altı hediye kış pelerinini açar. Kartopu düşmanı yavaşlatır, goblini tökezletir, köylüyü güldürür.
import { V } from './yer.js';
import * as T from '../vendor/three.module.min.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import * as HI from './iksir.js';
import { G, heal, restat, save, spawnMinion, spill, stun } from './game.js';
import { merge } from './geo.js';
import { icMat, propMat } from './models.js';
import { H, blocked, collide, engel, glowSprite, terrain } from './world.js';
import { mint, roll } from './esya.js';
import { kese } from './denge.js';

const { sin, cos, atan2, hypot, min, max, random, round, floor, PI } = Math, rnd = (a, b) => a + random() * (b - a), wrap = (a) => a - 2 * PI * round(a / (2 * PI));
export const AGAC = V ? [-3, -3.2] : [1.6, -5.9], PEL = 6, TOP = 10;
export const zorla = { v: null }; // denemede etkinliği açıp kapatır
const now = () => new Date(), sezon = (d = now()) => (d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear());
export const acik = () => zorla.v ?? ((d) => (d.getMonth() === 11 && d.getDate() >= 20) || (d.getMonth() === 0 && d.getDate() < 15))(now());
export const kalan = () => { const d = now(); return max(1, Math.ceil((new Date(sezon(d) + 1, 0, 15) - d) / 864e5)); };
const gun = () => { const d = now(); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); };
export const Y = () => { const q = (G.S.yb ??= { y: 0, n: 0, k: 0, d: 0, p: 0 }); if (acik() && q.y !== sezon()) { q.y = sezon(); q.n = 0; q.k = TOP; q.d = 0; } return q; };
// 0 yok, 1 sandıkta, 2 sırtta
export const pelerin = () => (G.S.yb?.p === 2 ? 'kis' : null);
export const giy = () => { const q = Y(); if (q.p) { q.p = q.p === 2 ? 1 : 2; restat(); save(); } };

let scene, agac, isik, duvar, on = null, next = 25, top_ = [], geoTop, kc = null, sapka, cuval, tasir = null, bek = 0;
const RENK = ['#e23b3b', '#ffd04a', '#4a9aff', '#ff7ac0', '#7ae06a'];
function agacParca() {
  const L = [['cyl', [0.2, 0.28, 0.9, 10], '#5f3f26', [0, 0.45, 0]], ['cyl', [0.62, 0.72, 0.34, 14], '#7a2a24', [0, 0.17, 0]], ['tor', [0.66, 0.045, 20], '#d9a441', [0, 0.33, 0], [1.571, 0, 0], 1, 1]];
  const K = [[1.75, 1.75, 1.45], [1.42, 1.5, 2.45], [1.06, 1.3, 3.4], [0.68, 1.1, 4.25]]; K.forEach(([r, h, y], i) => { L.push(['cone', [r, h, 18], i % 2 ? '#2f6b3f' : '#2a6038', [0, y, 0], [0, i, 0], 1, 0, 'yaprak']); L.push(['cone', [r * 0.55, h * 0.45, 14], '#eef4fa', [0, y + h * 0.3, 0], [0, 0, 0], 1, 0, false]); const n = 9 - i * 2; for (let q = 0; q < n; q++) { const a = q / n * PI * 2 + i * 0.7, R = r * 0.93, yy = y - h * 0.44; L.push(['ball', [0.095 - i * 0.008, 10], RENK[(q + i) % 5], [cos(a) * R, yy, sin(a) * R], [0, 0, 0], 1, 0.8]); const b = a + PI / n; L.push(['ball', [0.05, 7], '#ffe9a0', [cos(b) * R * 0.8, yy + h * 0.2, sin(b) * R * 0.8], [0, 0, 0], 1, 2]); } });
  for (let i = 0; i < 5; i++) { const a = i * PI * 0.4 + 0.314; L.push(['cone', [0.09, 0.34, 4], '#ffe07a', [cos(a) * 0.17, 5.02 + sin(a) * 0.17, 0], [0, 0, a - PI / 2], [1, 1, 0.5], 2]); } L.push(['ball', [0.13, 8], '#fff0b0', [0, 5.02, 0], [0, 0, 0], [1, 1, 0.5], 2]);
  // Dibindeki hediyeler
  [[1.25, 0.5, 0.5, 0], [-1.2, 0.75, 0.42, 1], [0.35, 1.45, 0.55, 2], [-0.65, 1.35, 0.36, 3], [1.6, -0.45, 0.36, 4]].forEach(([x, z, s, c]) => { const a = x * 2 + z; L.push(['box', [s, s * 0.8, s], RENK[c], [x, s * 0.4, z], [0, a, 0], 1, 0, false], ['box', [s * 1.03, s * 0.82, s * 0.16], '#fff2c8', [x, s * 0.4, z], [0, a, 0], 1, 0, false], ['box', [s * 0.16, s * 0.82, s * 1.03], '#fff2c8', [x, s * 0.4, z], [0, a, 0], 1, 0, false], ['tor', [s * 0.15, s * 0.045, 10], '#fff2c8', [x + s * 0.1, s * 0.9, z], [0, a, 0.5]], ['tor', [s * 0.15, s * 0.045, 10], '#fff2c8', [x - s * 0.1, s * 0.9, z], [0, a, -0.5]]); }); return L;
}
export function init(sc) {
  scene = sc; duvar = engel(AGAC[0], AGAC[1], 1); duvar[0] = 1e6; geoTop = new T.Mesh(merge([['ball', [0.15, 9], '#f4f8ff', [0, 0, 0], [0, 0, 0], 1, 0, false]]), propMat);
  sapka = new T.Mesh(merge([['cone', [0.2, 0.42, 12], '#c22a2a', [0, 0.3, -0.03], [-0.35, 0, 0], 1, 0, false], ['tor', [0.19, 0.055, 16], '#f6f2ea', [0, 0.12, 0], [1.571, 0, 0]], ['ball', [0.07, 9], '#f6f2ea', [0, 0.49, -0.12]]]), icMat);
  cuval = new T.Mesh(merge([['ball', [0.36, 14], '#b8864a', [0, 0.12, -0.36], [0.2, 0, 0], [1, 1.12, 0.9], 0, 'kumas'], ['cone', [0.16, 0.24, 10], '#a87a42', [0, 0.52, -0.32], [0, 0, 0], 1, 0, 'kumas'], ['tor', [0.11, 0.028, 12], '#d9a441', [0, 0.45, -0.33], [1.571, 0, 0]], ['box', [0.2, 0.2, 0.2], '#e23b3b', [0.13, 0.5, -0.45], [0.4, 0.5, 0.2], 1, 0, false], ['box', [0.21, 0.21, 0.05], '#fff2c8', [0.13, 0.5, -0.45], [0.4, 0.5, 0.2], 1, 0, false]]), icMat);
  for (const m of [sapka, cuval]) m.castShadow = true;
}
function kur(v) {
  on = v; duvar[0] = v ? AGAC[0] : 1e6; const y = H(...AGAC);
  if (v && !agac) { agac = new T.Mesh(merge(agacParca()), icMat); agac.castShadow = agac.receiveShadow = true; agac.position.set(AGAC[0], y, AGAC[1]); isik = [glowSprite('#ffd98a', 3), glowSprite('#ff9a5a', 6)]; isik[0].position.set(AGAC[0], y + 5, AGAC[1]); isik[1].position.set(AGAC[0], y + 2, AGAC[1]); isik[1].material.opacity = 0.28; scene.add(agac, ...isik); }
  if (agac) for (const o of [agac, ...isik]) o.visible = v; G.W().sv++;
}

// ---------- Çuvallı goblin ----------
const mesgul = () => G.run || G.bk?.s || G.dev?.s || G.gt?.s || G.ev || G.big || G.yl?.s || G.tut || G.S.lvl < 2 || G.P.state === 'dead' || G.P.fish || G.P.at || hypot(G.P.x, G.P.z) < 34 || G.zone?.id === 'yarik';
export const goblin = () => kc;
export function cagir() {
  const P = G.P; for (let i = 0; i < 40; i++) { const a = P.dir + rnd(-1.3, 1.3), r = rnd(8, 12), x = P.x + sin(a) * r, z = P.z + cos(a) * r; if (blocked(x, z, 1) || terrain(x, z) < 0 || Math.abs(terrain(x, z) - terrain(P.x, P.z)) > 3) continue; kc = spawnMinion('scout', max(1, G.S.lvl), x, z, { kac: 1, aggro: 0, hpM: 0.8, y: 0, vy: 0 }); kc.c = { ...kc.c, name: 'Çuvallı Goblin' }; kc.sure = 50; kc.tok = rnd(2.5, 4); { const c = (tasir = kc.rig.canli), p = c.D.p0, K = (b, y, z, s, rx = 0) => new T.Matrix4().compose(new T.Vector3(p[b * 3], p[b * 3 + 1] + y, p[b * 3 + 2] + z), new T.Quaternion().setFromEuler(new T.Euler(rx, 0, 0)), new T.Vector3(s, s, s)); c.tak(sapka, 5, K(5, 0.06, 0, 1.12)); c.tak(cuval, 3, K(3, -0.42, 0, 1.12)); c.isle(); } G.fx.ring(x, z, 2.6, '#ffd76a', 0.7); UI.toast('Çuvallı goblin! Hediyeleri kaçırıyor. Yakala ya da kartopuyla tökezlet.'); A.play('rare', x, z); return kc; } next = 12; return null;
}
const birak = () => { for (const m of [sapka, cuval]) tasir ? tasir.sok(m) : m.removeFromParent(); tasir = null; kc = null; next = rnd(80, 140); };
// Kaçan goblinin adımı (game.js updEnemy her karede çağırır)
export function kac(e, dt) {
  const P = G.P, d = hypot(P.x - e.x, P.z - e.z); let v = 0; e.aggro = 0; if (e !== kc) return false; e.sure -= dt; e.tok -= dt;
  if (e.st === 'stun') { if (e.t >= e.dur) { e.st = 'idle'; e.t = 0; } } else {
    e.st = 'idle'; if (d < 13) { v = e.hp < e.max * 0.5 ? 3.9 : 4.5; let a = atan2(e.x - P.x, e.z - P.z) + sin(G.time * 1.7 + e.lvl) * 0.75; for (const s of [0, 0.7, -0.7, 1.4, -1.4, 2.2, -2.2]) if (!blocked(e.x + sin(a + s) * 2.2, e.z + cos(a + s) * 2.2, 0.5) && terrain(e.x + sin(a + s) * 2.2, e.z + cos(a + s) * 2.2) > -0.2) { a += s; break; } e.dir += wrap(a - e.dir) * min(1, dt * 7); if (e.tok <= 0) { e.tok = rnd(3.5, 6); stun(e, 1.1); G.fx.text(e.x, 1.9, e.z, 'Tökezledi!', '#ffe08a', 16); A.play('coin', e.x, e.z); } if (random() < dt * 5) G.fx.spark(e.x, 0.9, e.z, RENK[floor(rnd(0, 5))], 1, 0.6, 0.12, 1.2, 0.7, 4); } else e.dir += wrap(atan2(P.x - e.x, P.z - e.z) - e.dir) * min(1, dt * 4);
  }
  const f = Math.exp(-8 * dt); e.kx *= f; e.kz *= f; if (e.don > 0) v = 0; else if (e.usu > 0) v *= 0.6; e.x += (sin(e.dir) * v + e.kx) * dt; e.z += (cos(e.dir) * v + e.kz) * dt; e.spd = v; e.vx = sin(e.dir) * v; e.vz = cos(e.dir) * v; e.mv = v ? 1 : 0; e.run = v > 0; e.walk += dt * v * 2.5; collide(e, 0.5); e.hx = e.x; e.hz = e.z; e.poise = 0;
  if (e.sure <= 0 || d > 30) { G.fx.puff(e.x, 0.6, e.z, '#f2f7ff', 8, 1.2, 1, 0.8, 1.2); UI.toast('Goblin çuvalıyla ortadan kayboldu'); e.st = 'dead'; e.t = 9; birak(); next = 45; } return true;
}
const ODUL = [['altın', (S) => { const n = kese(S.lvl, 18); S.gold += n; return `${n} altın`; }], ['taş', (S) => { S.rune += 3; return '3 efsun taşı'; }], ['toz', (S) => { S.dust += 3; return '3 yarık tozu'; }], ['iksir', (S) => { S.potions = max(S.potions, 5); HI.add(2); heal(G.P.max); return '2 hız iksiri ve dolu iksir çantası'; }], ['demir', (S) => { const n = 6 + (S.lvl >> 2); S.iron += n; return `${n} demir`; }]];
export function yendi(e) {
  if (!e.kac || e !== kc) return; const S = G.S, q = Y(), n = ++q.n; birak(); S.stat.yb = (S.stat.yb || 0) + 1; const L = [], a = ODUL[floor(random() * ODUL.length)][1](S); if (n % 2 === 0) L.push(mint(roll('guard', 2.4), S.lvl, 2)); q.k = min(20, q.k + 3); spill(e.x, e.z, L, 30 + S.lvl * 12);
  for (let i = 0; i < 5; i++) G.fx.spark(e.x, 1, e.z, RENK[i], 9, 3.4, 0.16, 5, 1, 7); A.play('rare'); G.fx.text(e.x, 2.2, e.z, `Hediye: ${a}`, '#ffe08a', 18);
  if (n === PEL && !q.p) { q.p = 2; restat(); setTimeout(() => { UI.banner('Kış Pelerini', 'Altı hediye topladın. Pelerin artık senin, Görünüm sekmesinden çıkarıp takabilirsin.'); A.play('quest'); }, 1500); } else UI.toast(n < PEL ? `Hediye ${n}/${PEL}. Altıncıda kış pelerini senin.` : `Bu kış ${n} hediye topladın`, 3600); UI.sync(); save();
}

// ---------- Ağaç ve kartopu ----------
export const hazir = () => Y().d !== gun();
export function agacHediye() { const q = Y(), S = G.S; if (!acik() || !hazir()) return false; q.d = gun(); const g = kese(S.lvl, 20); S.gold += g; S.rune += 2; q.k = max(q.k, TOP); A.play('quest'); G.fx.ring(AGAC[0], AGAC[1], 4, '#ffd76a', 0.9); UI.toast(`Ağacın altından: ${g} altın, 2 efsun taşı ve kartopu`); UI.sync(); save(); return true; }
export function doldur() { const q = Y(); if (q.k < TOP) { q.k = TOP; A.play('item'); UI.toast('On kartopu yuvarladın'); UI.sync(); } }
export function spots(t) { if (acik() && !G.run && hypot(G.P.x - AGAC[0], G.P.z - AGAC[1]) < 5) t(AGAC[0], AGAC[1], 'Yılbaşı ağacı', () => { doldur(); UI.open('yb'); }, 1.4); }
const SOZ = ['Hey! Sıra bende!', 'Kar yakamdan içeri girdi!', 'Bunu hatırlarım!', 'İsabet! Ama şanslıydın.', 'Çocuk gibisin, çok iyi.', 'Bir daha at bakalım!'];
const yolla = (x, y, z, tx, ty, tz, bit) => { const m = geoTop.clone(), d = hypot(tx - x, tz - z); scene.add(m); top_.push({ m, x, y, z, tx, ty, tz, t: 0, s: max(0.22, d / 15), bit }); };
export const adet = () => (acik() && G.S ? G.S.yb?.k || 0 : 0);
export function at() {
  const q = Y(), P = G.P; if (!acik() || q.k <= 0 || P.state === 'dead' || P.state === 'dodge' || G.time < bek || G.paused) return false; let b = null, bd = 13; bek = G.time + 0.45;
  for (const e of G.enemies) { if (e.st === 'dead' || e.k === 'dummy') continue; const d = hypot(e.x - P.x, e.z - P.z) - (e.kac ? 5 : 0); if (d < bd) { bd = d; b = { e }; } } if (!b) for (const n of G.npcs) { const d = hypot(n.x - P.x, n.z - P.z); if (d < min(bd, 9)) { bd = d; b = { n }; } }
  q.k--; const o = b?.e || b?.n, x = o ? o.x : P.x + sin(P.dir) * 7, z = o ? o.z : P.z + cos(P.dir) * 7; if (o) P.dir = atan2(x - P.x, z - P.z); A.play('swing'); UI.sync();
  yolla(P.x, H(P.x, P.z) + 1.4, P.z, x, H(x, z) + (o ? 1.1 : 0.1), z, () => {
    if (b?.e && b.e.st !== 'dead' && b.e.rig) { const e = b.e; e.usu = max(e.usu || 0, 3); e.flash = 0.12; if (!e.c.big && !e.c.still) stun(e, e.kac ? 2.2 : 0.7); if (!e.kac) e.aggro = max(e.aggro || 0, 4); G.fx.text(e.x, e.c.h + 0.4, e.z, e.kac ? 'Tökezledi!' : 'Üşüdü', '#d8f0ff', 17); }
    else if (b?.n) { const n = b.n; n.kt = (n.kt || 0) + 1; G.fx.text(n.x, 2.3, n.z, SOZ[floor(random() * SOZ.length)], '#ffffff', 16); G.S.stat.kt = (G.S.stat.kt || 0) + 1; setTimeout(() => { if (on && !G.paused && hypot(n.x - G.P.x, n.z - G.P.z) < 14) yolla(n.x, H(n.x, n.z) + 1.4, n.z, G.P.x, H(G.P.x, G.P.z) + 1.2, G.P.z, () => A.play('hurt')); }, 900); }
  }); return true;
}
export function update(dt) {
  if (!scene) return; const v = acik(); if (v !== on) { kur(v); if (v && G.mode === 'play' && G.S.yb?.y !== sezon()) { Y(); setTimeout(() => UI.banner('Yılbaşı', 'Meydana ağaç kuruldu. Çuvallı goblinleri yakala, kış pelerinini kazan.'), 5000); } UI.sync(); }
  for (const q of top_) { q.t += dt / q.s; const k = min(1, q.t); q.m.position.set(q.x + (q.tx - q.x) * k, q.y + (q.ty - q.y) * k + sin(k * PI) * 0.9, q.z + (q.tz - q.z) * k); if (k >= 1) { G.fx.puff(q.tx, q.ty - H(q.tx, q.tz), q.tz, '#f4f8ff', 5, 0.55, 1.4, 0.9, 0.6, 0.7); A.land('ice', q.tx, q.tz); scene.remove(q.m); q.bit(); q.o = 1; } } if (top_.some((q) => q.o)) top_ = top_.filter((q) => !q.o);
  if (kc && (!kc.rig || kc.st === 'dead')) birak(); if (!v || G.mode !== 'play' || G.paused) return;
  // Köyün üstüne usulca kar iner, ağacın ışıkları göz kırpar
  const P = G.P; if (hypot(P.x, P.z) < 34) { if (random() < dt * 26) G.fx.spark(P.x + rnd(-11, 11), rnd(5, 8), P.z + rnd(-12, 7), '#ffffff', 1, 0.5, 0.09, -0.6, 3.4, 0.35); if (isik) { isik[0].scale.setScalar(2.6 + sin(G.time * 2.6) * 0.5); if (random() < dt * 3 && hypot(P.x - AGAC[0], P.z - AGAC[1]) < 16) { const a = rnd(0, 6.3), y = rnd(0.8, 4), r = 1.7 * (1 - y / 5.4); G.fx.spark(AGAC[0] + cos(a) * r, y, AGAC[1] + sin(a) * r, RENK[floor(rnd(0, 5))], 1, 0.1, 0.16, 0.2, 0.9, 0); } } }
  if (!kc && (next -= dt) <= 0) { if (mesgul() || G.enemies.some((e) => e.aggro > 0 && e.st !== 'dead')) next = 6; else cagir(); }
}
