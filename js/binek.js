// Binek: Seyis Colt'un görevleriyle kazanılan at. Çağırma, biniş, dörtnal, bağ, evcilleştirme ve yarış.
import * as T from '../vendor/three.module.min.js';
import { G, rigOf, save, travelTo } from './game.js';
import { MAKE } from './mobs.js';
import { initRig, pose, propMat } from './models.js';
import { gait, cadence } from './anim.js';
import { merge } from './geo.js';
import { H, collide, glowSprite, zoneAt } from './world.js';
import { I } from './input.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import * as QS from './quest.js';
import { kese } from './denge.js';

const { sin, cos, hypot, min, max, abs, exp, random, atan2, PI } = Math, S = () => G.S, ez = (q) => q * q * (3 - 2 * q), clamp = (v, a, b) => max(a, min(b, v)), angD = (a, b) => atan2(sin(a - b), cos(a - b));
export const NEED = 15, SIZE = 1.3, BASE = 1.62;
// Bağ, binilen yolla güçlenir: [gereken metre, ad, kazandırdığı]
export const BOND = [[0, 'Yeni tanış', 'Atın çağırınca gelir.'], [1500, 'Alışkın', 'Dörtnal daha az enerji ister.'], [5000, 'Dost', 'İlk darbede seni sırtından düşürmez.'], [12000, 'Yoldaş', 'Sığ suda ve yokuşta yavaşlamaz.'], [25000, 'Tek yürek', 'Attan inerken vurduğun darbe iki kat güçlü.']];
// Donlar: [ad, renk çarpanı, altın, gereken bağ]
export const COATS = [['Doru', [1, 1, 1], 0, 1], ['Al', [1.65, 1.15, 0.85], 1500, 1], ['Yağız', [0.34, 0.34, 0.4], 2500, 2], ['Kır', [3.6, 8.2, 16.5], 4000, 3]];
export const bond = () => { const a = S().at; let l = 0; while (l < BOND.length && (a?.m || 0) >= BOND[l][0]) l++; return l; };
export const own = () => !!S()?.at?.own;
export const speed = () => BASE * (1 + 0.03 * (bond() - 1));

let scene, P, rig, w = 0, wild, race, hitT = 0, near = 0, iste = 0; const runners = [];
const coat = (r, i) => r.mmat.color.setRGB(...COATS[i || 0][1]);
export const recoat = () => { if (rig) coat(rig, S().at?.c); };
export const rigFor = () => { recoat(); return rig; };
export function init(sc) { scene = sc; P = G.P; rig = make(SIZE); }
function make(s) { const r = initRig(MAKE.at()); r.root.scale.setScalar(s); r.root.visible = false; scene.add(r.root); return r; }

// Eklem açıları ve yükseklik bir önceki kareden yumuşatılır: bozuk bir sayı bir kez girerse hep kalır. At her çağrıldığında temizlenir
const say = Number.isFinite;
function onar(r) {
  for (const b of [r.body, ...r.bones.map((n) => r[n])]) { const q = b.rotation, c = b.position; if (!say(q.x + q.y + q.z)) q.set(0, 0, 0); if (b === r.body && !say(c.x + c.y + c.z)) c.set(0, r.hip, 0); }
  if (!say(r.y)) r.y = null; if (!say(r.tilt)) r.tilt = 0;
}

// ---------- Biniş ve iniş ----------
// P.at: { s: 'call' at geliyor | 'up' sıçrıyor | 'on' sırtında | 'off' iniyor, t, x, z }
export const riding = () => !!P?.at && (P.at.s === 'on' || P.at.s === 'up' || P.at.s === 'tame'), mounted = () => P?.at?.s === 'on' || P?.at?.s === 'tame';
export const can = () => own() && !G.run && !P.at && P.state === 'idle' && G.calm > 1.2 && !G.tame;
export function toggle(quiet) {
  if (!own() || G.tame) return; if (P.at && P.at.s !== 'off') return off();
  // Yalnız gerçekten dövüşülürken geri çevrilir; hamle bitiyor ya da eski at uzaklaşıyorsa basış birazdan yerine gelir
  if (!can()) { if (quiet || P.state === 'dead') return; if (G.run || !(G.calm > 0)) { UI.toast(G.run ? 'Yarıkta ata binemezsin' : 'Çatışmada ata binemezsin'); A.play('no'); } else iste = 2.6; return; }
  iste = 0; onar(rig);
  const a = P.dir + PI + 0.5; P.at = { s: 'call', t: 0, x: P.x + sin(a) * 11, z: P.z + cos(a) * 11, d: P.dir, m: 1 }; recoat(); rig.root.visible = true; A.play('neigh'); G.fx.puff(P.at.x, 0.2, P.at.z, '#b9a37c', 7, 1, 1.4, 0.7, 0.8);
}
export function off(leap) {
  const o = P.at; if (!o || o.s === 'off') return; if (o.s === 'call') { P.at = { ...o, s: 'off', t: 0, d: o.d + PI, v: 5 }; return; } // hızı yazılmazsa konumu hesaplanamaz, at görünmez kalır
  P.at = { s: 'off', t: 0, x: P.x, z: P.z, d: P.yaw ?? P.dir, m: o.m || 0, v: leap ? 9 : 5 }; P.hop = leap ? 0.34 : 0.26; P.hopL = lift(); if (!leap) { const a = P.dir - PI / 2; P.x += sin(a) * 0.55; P.z += cos(a) * 0.55; collide(P, P.r); }
}
export function clear() { if (P?.at) P.at = null; if (P) P.hop = 0; if (rig) rig.root.visible = false; G.tame = null; iste = 0; }
// Darbe alınca: alışkın olmayan at ilk vuruşta, dost at ikinci vuruşta binicisini düşürür
export function hit() { if (!mounted() || G.tame) return; if (bond() >= 3 && G.time - hitT > 4) { hitT = G.time; A.play('horse'); return; } off(); A.play('neigh'); }
// At üstünde kaçınma düğmesi dörtnal koşturur
export function spur() { const c = bond() > 1 ? 18 : 26; if (P.en < c || P.at.g > 0) { A.play('no'); return; } P.en -= c; P.at.g = 2.4; A.play('horse'); G.fx.puff(P.x, 0.2, P.z, '#b9a37c', 9, 1.1, 1.8, 0.7, 0.8); }
export const factor = () => speed() * (P.at.g > 0 ? 1.32 : 1);
const lift = () => (P.at?.s === 'on' || P.at?.s === 'tame' ? 1 : 0) * SEAT;
const SEAT = 0.74; // binicinin kalçası yürürkenkine göre bu kadar yukarıdadır
// Binici duruşu: dizler açık, topuklar aşağıda, eller dizginde
export function ride(p, m, t) {
  const b = sin(w * (m > 0.55 ? 1 : 2)) * 0.05 * m, f = 0.1 + m * 0.24; Object.assign(p, { torso: [f + b, 0, 0], head: [-f * 0.7, sin(t * 0.5) * 0.25 * (1 - min(1, m * 2))], armL: [-0.62 - b, -0.32, 0.1], foreL: [-1.05 + b * 2], armR: [-0.42 + b, 0.1, -0.22], foreR: [-0.62], weapon: [2.55 + 0.42 + 0.62 - f, -0.35], cape: [0.25 + m * 0.75 + b] });
  p.legR = [-1.12, -0.2, -0.52]; p.legL = [-1.12, 0.2, 0.52]; p.shinR = [1.28]; p.shinL = [1.28];
}
// Kahramanın o karede yerden yüksekliği
export function height(dt) {
  if (P.hop > 0) { P.hop = max(0, P.hop - dt); const q = P.hop / 0.34; return P.hopL * q + sin(q * PI) * 0.35; }
  const o = P.at; if (!o) return 0; if (o.s === 'up') { const q = min(1, o.t / 0.32); return SEAT * ez(q) + sin(q * PI) * 0.45; } return riding() ? SEAT + (o.by || 0) : 0;
}

// ---------- Her kare ----------
function step(r, o, v, dt, t, buck) {
  const m = (o.m = (o.m || 0) + (clamp((v / 8.5) ** 0.75, 0, 1.12) - (o.m || 0)) * (1 - exp(-7 * dt))), w0 = o.w || 0; o.w = w0 + dt * min(19, v * cadence('at', r, m)); const g = gait('at', r, o.w, m, t, 3), p = { ...g.p, ...g.legs };
  if (o.gr) { p.head = [p.head[0] + 0.75 * o.gr, 0]; } if (buck) { p.head = [-0.35 + sin(t * 9) * 0.3, sin(t * 3) * 0.3]; }
  pose(r, p, min(1, dt * 26)); o.by = g.by * SIZE; r.body.position.y = r.hip + g.by; r.body.rotation.x = g.rx + (buck || 0); r.body.rotation.z = g.rz;
  const n = m > 0.55 ? 3 : 2, a = Math.floor(w0 / (PI * 2) * n), b = Math.floor(o.w / (PI * 2) * n); if (a !== b && v > 0.5) return 1; return 0;
}
const put = (r, x, z, d, dt) => { const y = H(x, z); r.y = r.y == null || abs(y - r.y) > 2 ? y : r.y + (y - r.y) * min(1, dt * 14); const f = r === rig ? 0.24 : 0; r.root.position.set(x + sin(d) * f, r.y, z + cos(d) * f); r.root.rotation.y = d; const s = SIZE * 0.8, k = (H(x + sin(d) * s, z + cos(d) * s) - H(x - sin(d) * s, z - cos(d) * s)) / (2 * s); r.tilt = (r.tilt || 0) + (clamp(-k, -0.6, 0.6) * 0.8 - (r.tilt || 0)) * min(1, dt * 8); r.root.rotation.x = r.tilt; };
export function update(dt) {
  if (iste > 0) { iste -= dt; if (!(G.calm > 0) || P.state === 'dead') iste = 0; else if (can()) toggle(true); }
  const t = G.time, o = P.at; if (o) {
    o.t += dt; if (o.g > 0) o.g -= dt;
    if (P.state === 'dead' && o.s !== 'off') { off(); }
    else if (o.s === 'call') { const dx = P.x - o.x, dz = P.z - o.z, d = hypot(dx, dz), v = dt > 0 ? min(d / dt, 15.5) : 0; o.d += angD(atan2(dx, dz), o.d) * min(1, dt * 12); o.x += dx / (d || 1) * v * dt; o.z += dz / (d || 1) * v * dt; if (step(rig, o, v, dt, t)) A.hoof(0.8); put(rig, o.x, o.z, o.d, dt); if (d < 0.5) { if (P.state === 'idle') { o.s = 'up'; o.t = 0; A.play('equip'); } else off(); } else if (o.t > 4) clear(); }
    else if (o.s === 'off') { const q = clamp((o.t - 0.45) / 0.5, 0, 1), v = max(o.v * (1 - o.t * 2.2), 13 * q); if (o.t > 0.45) o.d += angD(o.dd ??= P.dir + PI * 0.8, o.d) * min(1, dt * 4); o.x += sin(o.d) * v * dt; o.z += cos(o.d) * v * dt; if (step(rig, o, v, dt, t)) A.hoof(0.5); put(rig, o.x, o.z, o.d, dt); if (o.t > 2.4) { rig.root.visible = false; if (P.at === o) P.at = null; } }
    else if (!G.tame) {
      if (o.s === 'up' && o.t > 0.32) { o.s = 'on'; o.t = 0; UI.sync(); }
      const v = dt > 0 ? min(16, hypot(P.x - (o.lx ?? P.x), P.z - (o.lz ?? P.z)) / dt) : 0; o.lx = P.x; o.lz = P.z; if (S().at && o.s === 'on') { const b = bond(); S().at.m += v * dt; if (bond() > b) { const k = BOND[bond() - 1]; UI.banner(`Bağ: ${k[1]}`, k[2]); A.play('level'); } }
      const f = step(rig, o, v, dt, t); w = o.w; if (f) { A.hoof(min(1, 0.4 + v / 12)); if (P.wade > 0.06) G.fx.splash(P.x, P.z, 0.8 + P.wade); else if (v > 6) G.fx.puff(P.x - sin(P.dir) * 0.9, 0.12, P.z - cos(P.dir) * 0.9, zoneAt(P.x, P.z).id === 'buz' ? '#f2f6ff' : '#a8946c', 1, 0.55, 0.6, 0.35, 0.6, 0.3); }
      put(rig, P.x, P.z, P.yaw ?? P.dir, dt); if (v < 0.4 && random() < dt * 0.06) A.play('horse');
    }
  }
  tameUpd(dt, t); raceUpd(dt); herd(dt, t);
}

// ---------- Kurtarılan atlar: bağlıyken bekler, çözülünce koşarak uzaklaşır ----------
export function tie(x, z, d) { const r = initRig(MAKE.at()); r.root.scale.setScalar(1.18); coat(r, 1 + (abs(x * 3 + z) | 0) % 3); scene.add(r.root); const o = { r, x, z, d, t: 0, free: 0 }; runners.push(o); return o; }
export function untie(o) { if (o.free) return; o.free = 1; o.t = 0; A.play('neigh', o.x, o.z); }
export function dropTied(o) { const i = runners.indexOf(o); if (i >= 0) { runners.splice(i, 1); scene.remove(o.r.root); } }
function herd(dt, t) {
  for (const o of [...runners]) { const far = hypot(o.x - G.cx, o.z - G.cz); o.r.root.visible = far < 26 && !G.run; if (o.free) { o.t += dt; if (o.t > 4.5) { dropTied(o); continue; } } if (!o.r.root.visible) continue; const v = o.free ? min(11, o.t * 14) : 0; if (o.free) { o.d += angD(atan2(24.5 - o.x, -o.z), o.d) * min(1, dt * 3); const q = { x: o.x + sin(o.d) * v * dt, z: o.z + cos(o.d) * v * dt }; collide(q, 0.5); o.x = q.x; o.z = q.z; } if (step(o.r, o, v, dt, t + o.d) && v) A.hoof(0.5); put(o.r, o.x, o.z, o.d, dt); }
}

// ---------- Evcilleştirme: Zephyr sallanır, joystick ile karşı yöne yaslanıp dengede kalınır ----------
const TAME = 15, at4 = () => QS.active().find((a) => a.q.t === 'tame' && !a.s.ok);
export function wildAt() { return at4() ? wild : null; }
export function spots(t) {
  const a = at4(); if (a && wild && !G.tame && !G.ev) t(wild.x, wild.z, 'Zephyr\'in sırtına atla', startTame, 0.8);
  const q = raceQ(); if (q && !G.ev) t(q.path[0][0], q.path[0][1], 'Yarışa başla', () => startRace(q), 1.6);
}
function startTame() {
  if (G.enemies.some((e) => e.st !== 'dead' && e.k !== 'dummy' && hypot(e.x - P.x, e.z - P.z) < 9)) { A.play('no'); return UI.toast('Önce yakındaki düşmanları uzaklaştır'); }
  if (P.at) clear(); coat(rig, 0); rig.root.visible = true; wild.r.root.visible = false; P.at = { s: 'tame', t: 0, m: 0, x: wild.x, z: wild.z }; P.dir = P.yaw = wild.d; G.auto = null; G.tame = { t: 0, b: 0, v: 0, f: 0.4, n: 0.8, cx: wild.x, cz: wild.z }; A.play('neigh'); UI.tame(G.tame); UI.banner('Zephyr', 'Çubuğu altın bölgeye doğru it, dengede kal');
}
function tameUpd(dt, t) {
  const a = at4(); if (a && !wild) { const r = make(SIZE); coat(r, 0); wild = { r, x: a.q.at[0], z: a.q.at[1], d: 0.7, t: 0 }; collide(wild, 0.8); }
  if (wild) { const d = hypot(wild.x - P.x, wild.z - P.z), see = !!a && !G.tame && !G.run && d < 34; wild.r.root.visible = see; if (see) { if (d < 11 && near >= 11) A.play('horse', wild.x, wild.z); near = d; wild.gr = d > 9 ? max(0, sin(t * 0.4)) : 0; if (d < 9) wild.d += angD(atan2(P.x - wild.x, P.z - wild.z), wild.d) * min(1, dt * 2); step(wild.r, wild, 0, dt, t); put(wild.r, wild.x, wild.z, wild.d, dt); } }
  const g = G.tame; if (!g) return; const o = P.at; if (!o || P.state === 'dead') { G.tame = null; UI.tame(null); return; }
  g.t += dt; const hard = 0.75 + g.t / TAME * 0.55; if ((g.n -= dt) <= 0) { g.n = 0.9 + random() * 0.8; g.f = (random() < 0.62 ? -Math.sign(g.f || 1) : Math.sign(g.f || 1)) * (0.7 + random() * 0.7) * hard; if (random() < 0.4) A.play('horse'); }
  g.v += (g.f * 1.5 + g.b * 1.1 + I.x * 4.2) * dt; g.v *= exp(-1.9 * dt); g.b += g.v * dt; UI.tame(g);
  o.d2 = (o.d2 || 0) + dt * (0.9 + sin(t * 0.8) * 0.5); const R = 3.2, v = 5.2 + sin(t * 2) * 1.5; P.dir += dt * (1.5 + sin(t * 1.3)) ; const q = { x: P.x + sin(P.dir) * v * dt, z: P.z + cos(P.dir) * v * dt }, dc = hypot(q.x - g.cx, q.z - g.cz); if (dc > R) P.dir += angD(atan2(g.cx - q.x, g.cz - q.z), P.dir) * min(1, dt * 5); collide(q, 0.6); P.x = q.x; P.z = q.z; P.yaw = P.dir;
  const bk = sin(t * 7.5) * 0.3 * hard; if (step(rig, o, v, dt, t, bk)) A.hoof(1); o.by += abs(bk) * 0.5; w = o.w; put(rig, P.x, P.z, P.dir, dt); P.tz = g.b * 0.55; if (random() < dt * 9) G.fx.puff(P.x, 0.1, P.z, '#a8946c', 2, 0.8, 1, 0.45, 0.7);
  if (abs(g.b) > 1) { G.tame = null; UI.tame(null); P.tz = 0; P.at = null; rig.root.visible = false; wild.x = P.x; wild.z = P.z; wild.d = P.dir; P.x += cos(P.dir) * 1.4 * Math.sign(-g.b); P.z -= sin(P.dir) * 1.4 * Math.sign(-g.b); collide(P, P.r); P.state = 'hit'; P.t = 0; P.hop = 0.34; P.hopL = SEAT; A.play('neigh'); A.play('slam'); UI.toast('Zephyr seni sırtından attı. Sakinleşsin, yeniden dene', 3200); }
  else if (g.t >= TAME) { G.tame = null; UI.tame(null); P.tz = 0; o.s = 'on'; o.t = 0; o.lx = P.x; o.lz = P.z; S().at = { own: 1, m: 0, c: 0, best: 0 }; G.fx.ring(P.x, P.z, 6, '#ffd76a', 0.9); G.fx.spark(P.x, 1, P.z, '#ffe6a0', 40, 3, 0.2, 4, 1, 2); A.play('level'); UI.banner('Zephyr artık seninle', 'At düğmesiyle çağırır, yeniden basınca inersin'); QS.advance(a); save(); }
}
export const TAMET = TAME;

// ---------- Yarış: kapılardan sırayla ve süre bitmeden geçilir ----------
export const RACE = { id: 'yaris', name: 'Zephyr Parkuru', t: 'race', free: 1, time: 30, path: [[11, 24], [11, 38], [0, 44], [-14, 41], [-27, 31], [-34, 17], [-36, 1], [-31, -15], [-16, -30], [0, -33], [16, -27], [31, -19], [38, -5], [38, 8], [31, 16.5], [18, 16.3]] };
const raceQ = () => QS.active().find((a) => a.q.t === 'race' && !a.s.ok)?.q || (race?.want ? RACE : null);
export const wantRace = () => { race ??= {}; race.want = true; UI.toast('Başlangıç kapısı köyün güney çıkışında. Atınla gel', 3600); };
export const gateAt = () => { const e = G.ev; if (e?.t === 'race') return e.q.path[e.i]; const q = raceQ(); return q ? q.path[0] : null; };
function startRace(q) { if (!mounted()) { A.play('no'); return UI.toast('Yarış at sırtında başlar. Önce atını çağır'); } G.ev = { t: 'race', q, i: 1, left: q.time, max: q.time }; A.play('bigwarn'); UI.banner('Yarış başladı', 'Altın kapılardan sırayla geç'); UI.quest(); }
function gates() {
  if (race?.m) return race.m; race ??= {}; const g = new T.Group(), flag = (y, c) => ['box', [3.5, 0.62, 0.05], c, [0, y, 0]]; const m = new T.Mesh(merge([...[-1.9, 1.9].flatMap((x) => [['cyl', [0.09, 0.12, 3.5, 10], '#6d4522', [x, 1.75, 0]], ['ball', [0.17, 12], '#e0a93a', [x, 3.55, 0], [0, 0, 0], 1, 1.4], ['cyl', [0.24, 0.3, 0.25, 10], '#8a8f98', [x, 0.1, 0]]]), ['cyl', [0.06, 0.06, 3.9, 8], '#6d4522', [0, 3.2, 0], [0, 0, 1.571]], flag(2.85, '#b3261a'), ...[-1.2, -0.4, 0.4, 1.2].map((x) => ['cone', [0.3, 0.55, 3], '#e0a93a', [x, 2.32, 0], [PI, 0, 0], [1, 1, 0.15]])]), propMat), s = glowSprite('#ffd76a', 6); m.castShadow = true; s.position.y = 1.7; g.add(m, s); g.visible = false; scene.add(g); return (race.m = g);
}
function raceUpd(dt) {
  const q = raceQ(), e = G.ev?.t === 'race' ? G.ev : null; if (!q && !e) { if (race?.m) race.m.visible = false; return; } const g = gates(), L = (e || { q }).q.path, i = e ? e.i : 0, [x, z] = L[i], [a, b] = L[i ? i - 1 : 1], [c, d] = L[i + 1] || [2 * x - a, 2 * z - b];
  g.visible = !G.run && hypot(x - G.cx, z - G.cz) < 40; g.position.set(x, H(x, z), z); g.rotation.y = i ? atan2(c - a, d - b) : atan2(L[1][0] - x, L[1][1] - z); g.children[1].material.opacity = 0.45 + 0.25 * sin(G.time * 5);
  if (!e) return; if (!P.at || P.at.s === 'off') return QS.fail('Yarışta attan inilmez'); const o = e.left; e.left -= dt; if (Math.ceil(o) !== Math.ceil(e.left)) UI.quest(); if (e.left <= 0) return QS.fail('Süre doldu. Başlangıç kapısından yeniden dene');
  if (hypot(P.x - x, P.z - z) < 3.1) {
    e.i++; G.fx.ring(x, z, 4, '#ffd76a', 0.6); G.fx.spark(x, 1.4, z, '#ffe6a0', 18, 3, 0.18, 3, 0.7, 2); A.play('item'); UI.quest();
    if (e.i >= L.length) { const s = S(), tm = e.max - e.left, nb = !s.at.best || tm < s.at.best; if (nb) s.at.best = +tm.toFixed(1); G.ev = null; race.want = false; s.at.m += 250; G.fx.ring(P.x, P.z, 7, '#ffd76a', 0.9); if (e.q.free) { const gold = kese(s.lvl, nb ? 24 : 5); s.gold += gold; UI.banner(nb ? 'Yeni rekor' : 'Yarış bitti', `${tm.toFixed(1)} saniye, +${gold} altın`); A.play('quest'); UI.sync(); UI.quest(); } else { const a = QS.active().find((k) => k.q === e.q); UI.toast(`Süren ${tm.toFixed(1)} saniye`, 3200); if (a) QS.advance(a); } save(); }
  }
}
