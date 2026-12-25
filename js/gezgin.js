// Gezgin savaşçılar: haritada kendi başına dolaşıp avlanan üç kişi. Oyuncunun yanından geçerken selam verir, başı sıkışınca yardım ederler.
// Dünya devi uyandığında üçü de oraya gider (dev.js). Oyuncunun görev yaratıklarına dokunmazlar.
import * as D from './data.js';
import { H, blocked, collide } from './world.js';
import { makeHero, initRig, pose, settle } from './models.js';
import { dye } from './salon.js';
import { tut } from './tavir.js';
import { heroGait, pace, runK, cadence } from './anim.js';
import * as A from './audio.js';
import * as QS from './quest.js';
import * as UI from './ui.js';
import { G, keys } from './game.js';
import { tip } from './silah.js';
import { ekranda } from './suru.js';

const { hypot, sin, cos, atan2, random, max, min, exp, abs } = Math, rnd = (a, b) => a + random() * (b - a), turn = (a, b) => atan2(sin(a - b), cos(a - b)), pick = (L) => L[(random() * L.length) | 0];
const CREW = [
  ['Noble', 'genc', -1, { weapon: 'demir_kilic', shield: 'demir_kalkan', chest: 'avci_zirhi', boots: 'avci_botu' }],
  ['Brawn', 'savasci', 2, { weapon: 'savas_baltasi', shield: 'yengec_kalkan', head: 'demir_migfer', chest: 'demir_zirh', boots: 'sovalye_botu' }],
  ['River', 'genc', 0, { weapon: 'goblin_satiri', shield: 'kabuk_kalkan', head: 'goblin_migferi', chest: 'zincir_zirh', boots: 'yol_botu' }],
];
const HI = [['Selam olsun, Bekçi!', 'Kolay gelsin!', 'Köyde senden bahsediyorlar.', 'Bu taraf tekin değil, dikkatli ol.'], ['Ooo, yol arkadaşı!', 'Keskin olsun kılıcın.', 'Zırhım ağır ama içim rahat.', 'Avın bol olsun.'], ['Merhaba!', 'Borin\'e uğradın mı? Balta biledi bana.', 'Gece baskınını duydun mu?', 'Devler uyanırsa orada görüşürüz.']];
const HELP = ['Yardıma geldim!', 'Dayan, yanındayım!', 'Arkanı bana bırak!'], JOIN = ['Seninle gelirim. Önden buyur!', 'Tam da yol arkadaşı arıyordum.', 'Olur, birlikte daha hızlı biter.'], LEAVE = ['Buradan sonrası sende. Görüşürüz!', 'Yoruldum, biraz dinleneyim.', 'Güzel gündü, yine çağır.'], DONE = ['Bu da tamam.', 'Güzel dövüştü.', 'Sıradaki!', 'Biraz soluklanayım.'];
export const crew = []; const ACTIVE = 2, PARTY = 300; let next = 12;
// Gruptaki gezgin: oyuncuyu izler, savaşına katılır, ortak yıkılan yaratığın kazancı oyuncuya yazılır
export const mate = () => crew.find((h) => h.grp > 0);
export function join(h) { if (mate()) return; release(h); Object.assign(h, { grp: PARTY, help: null, hi: 1, wave: 1.4 }); say(h, JOIN[h.i]); A.play('quest'); UI.toast(`${h.name} grubuna katıldı`); QS.did('grp'); G.S.stat.grp = (G.S.stat.grp || 0) + 1; }
export function part(h = mate()) { if (!h) return; Object.assign(h, { grp: 0, tired: G.time + 100, rest: 3, hx: h.x, hz: h.z, wx: h.x, wz: h.z, kills: 0, wave: 1.6 }); say(h, LEAVE[h.i]); }
export function spots(t) { if (!mate() && !G.dev?.s) for (const h of crew) if (h.on && h.r.root.visible && !(h.tired > G.time)) t(h.x, h.z, `${h.name}: gruba çağır`, () => join(h)); }

export function init(sc) {
  CREW.forEach(([name, look, dl, eq], i) => { const r = initRig(makeHero(look)); dye(r, [2, 1, 6][i]); r.dress(eq); r.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); r.root.visible = false; sc.add(r.root); crew.push({ name, i, dl, r, x: 0, z: 0, s: 'idle', t: 0, m: 0, walk: i, dir: 0, kx: 0, kz: 0, cd: 1, n: 0, msgT: 0, hi: 0, on: false }); }); G.gez = crew; G.part = () => part();
}
const release = (h) => { if (h.tg?.duel === h) h.tg.duel = null; h.tg = null; };
export function off(h, puff) { release(h); h.on = false; if (h.grp > 0) { h.grp = 0; UI.toast(`${h.name} gruptan ayrıldı`); } if (puff && h.r.root.visible) G.fx.puff(h.x, 0.9, h.z, '#b9b2a4', 6, 1.2, 0.8, 0.5, 1); h.r.root.visible = false; }
export function reset() { next = 12; for (const h of crew) { h.grp = 0; off(h); } }
export const say = (h, a, t = 3.4) => { h.msg = a; h.msgT = t; };
export const lvl = (h) => max(1, G.S.lvl + h.dl);

// Yürüme ve itilme: istenen yöne doğru, engellere çarparak
export function move(h, x, z, v, dt, face) {
  const dx = x - h.x, dz = z - h.z, l = hypot(dx, dz) || 1, a = v ? min(v, l * 5) : 0; h.dir += turn(face ?? atan2(dx, dz), h.dir) * (1 - exp(-9 * dt)); h.kx *= exp(-6 * dt); h.kz *= exp(-6 * dt);
  h.x += (dx / l * a + h.kx) * dt; h.z += (dz / l * a + h.kz) * dt; collide(h, 0.45); h.m += (min(1, a / 3.5) - h.m) * (1 - exp(-10 * dt)); h.rn = (h.rn || 0) + (runK(a) - (h.rn || 0)) * (1 - exp(-7 * dt)); h.walk += dt * (a > 0.05 ? pace(a, h.r) : 0); return l;
}
export function draw(h, dt, cheer) {
  if (!ekranda(h.r.root.position)) { h.r.root.position.set(h.x, H(h.x, h.z), h.z); h.r.root.rotation.y = h.dir; return; }
  const r = h.r, w = h.s === 'atk', still = 1 - h.m, k = 1 - exp(-(w ? 30 : 18) * dt), g = heroGait(r, h.walk, h.m, G.time + h.i * 1.7, still, h.rn), p = { ...g.p, ...g.legs }; tut(r, tip(CREW[h.i][3].weapon), p, h.walk, h.m, h.rn, G.time);
  if (cheer) Object.assign(p, { armR: [-2.9 + 0.12 * sin(G.time * 7 + h.i), 0, -0.25], foreR: [-0.2], weapon: [1.4], head: [-0.25], armL: [-0.4, 0, 0.4] });
  else if (w || (h.guard && h.m < 0.6)) { const g = tip(CREW[h.i][3].weapon).gard; for (const n in g) p[n] = g[n].slice(); }
  if (w) { const Z = tip(CREW[h.i][3].weapon).dizi, S = Z[h.n % Z.length].p, base = { ...p }; keys(p, h.t, [[0, base], [0.14, S.a], [0.2, S.a], [0.28, S.b], [0.42, S.c], [0.62, base]]); p.legR[0] += 0.3 * still; p.legL[0] -= 0.4 * still; p.shinL[0] += 0.3 * still; }
  if (h.s === 'hit') Object.assign(p, { torso: [-0.4, 0.3], head: [0.25, -0.2], armR: [-0.5, 0, -0.8], armL: [-0.4, 0, 0.8] });
  if (h.wave > 0 && !w) { h.wave -= dt; Object.assign(p, { armL: [-2.5, 0, 0.35 + 0.25 * sin(G.time * 9)], foreL: [-0.5] }); }
  { const s = hypot(h.x - G.P.x, h.z - G.P.z) < 13; if (s !== h.shd) { h.shd = s; r.root.traverse((o) => { if (o.isMesh) o.castShadow = s; }); } } // uzaktakinin gölgesi çizilmez
  pose(r, p, k); settle(r); r.body.position.y += g.up; r.root.position.set(h.x, H(h.x, h.z), h.z); r.root.rotation.y = h.dir;
}
// Bir vuruş: kıvılcım, küçük sayı ve kısık ses. true dönerse yaratık yıkıldı
export function strike(h, e, n, floor) {
  const d = hypot(e.x - h.x, e.z - h.z) || 1, q = 1 - e.c.r * 0.8 / d, x = h.x + (e.x - h.x) * q, z = h.z + (e.z - h.z) * q; e.hp = max(floor, e.hp - n); e.fl = max(e.fl || 0, 0.5);
  G.fx.spark(x, 1.1, z, e.c.blood, 5, 2.4, 0.15, 2, 0.35, 5); if (hypot(h.x - G.P.x, h.z - G.P.z) < 16) G.fx.text(x, min(1.9, e.c.h), z, `${n}`, '#b9c6d2', 11); A.ally(e.c.mat, x, z); return e.hp <= 0;
}

// Avlanacak yaratık: uyanmamış, yalnız, oyuncunun görevinde olmayan
function prey(h) {
  const P = G.P, need = QS.active().flatMap((a) => (a.s.ok ? [] : a.q.kill || [])); let b = null, bd = 26;
  for (const e of G.enemies) { if (e.st !== 'idle' || e.duel || e.aggro > 0 || e.az || e.minion || e.chest || e.dev || e.c.big || e.c.still || e.c.solid || e.k === 'dummy' || need.includes(e.k) || hypot(e.x - P.x, e.z - P.z) < 9 || e === G.foe) continue; const d = hypot(e.x - h.x, e.z - h.z); if (d < bd) { bd = d; b = e; } } return b;
}
// Oyuncunun yanında ona saldıran bir yaratık varsa yardıma gider
const threat = (h) => { let b = null, bd = h.grp > 0 ? 17 : 13; if (h.grp > 0 && G.foe?.rig && G.foe.st !== 'dead' && !G.foe.duel && G.foe.k !== 'dummy' && hypot(G.foe.x - h.x, G.foe.z - h.z) < 15) return G.foe; for (const e of G.enemies) if (e.st !== 'idle' && e.st !== 'dead' && e.st !== 'back' && !e.duel && !e.c.still && e.aggro >= 0 && hypot(e.x - G.P.x, e.z - G.P.z) < 9) { const d = hypot(e.x - h.x, e.z - h.z); if (d < bd) { bd = d; b = e; } } return b; };
function enter(h) {
  const P = G.P, L = D.CAMPS.filter((c) => { const d = hypot(c[4] - P.x, c[5] - P.z); return d > 20 && d < 48; }), c = pick(L); if (!c) return false;
  for (let n = 0; n < 20; n++) { const a = rnd(0, 6.283), x = c[4] + cos(a) * rnd(6, 13), z = c[5] + sin(a) * rnd(6, 13), d = hypot(x - P.x, z - P.z); if (d < 30 || d > 50 || blocked(x, z, 0.8)) continue; Object.assign(h, { x, z, hx: c[4], hz: c[5], s: 'idle', t: 0, m: 0, cd: 1, on: true, tg: null, rest: 1, stuck: 0, kills: 0, hi: 0, msgT: 0, help: null, guard: false, wx: c[4], wz: c[5] }); return true; } return false;
}
function hunt(h, dt) {
  const P = G.P, dP = hypot(P.x - h.x, P.z - h.z), alive = P.state !== 'dead'; h.t += dt; h.cd -= dt; h.msgT -= dt; h.rest -= dt;
  if (h.grp > 0) { h.kills = 9; if ((h.grp -= dt) <= 0) part(h); else if (dP > 27 && alive) { const a = P.dir + Math.PI + rnd(-0.7, 0.7); for (const q of [9, 6, 3]) { const x = P.x + sin(a) * q, z = P.z + cos(a) * q; if (!blocked(x, z, 0.6)) { h.x = x; h.z = z; h.help = null; break; } } } }
  if (dP > 58 && !(h.grp > 0)) return off(h);
  if (!h.hi && dP < 7 && alive && h.s === 'idle' && !h.help) { h.hi = 1; h.wave = 1.6; say(h, pick(HI[h.i])); } else if (dP > 24) h.hi = 0;
  if ((h.s === 'hit' && h.t > 0.4) || (h.s === 'atk' && h.t > 0.62)) { if (h.s === 'atk') h.cd = rnd(0.3, 1); h.s = 'idle'; h.t = 0; }
  if (h.help && (h.help.st === 'dead' || (h.help.st === 'idle' && !(h.grp > 0 && h.help === G.foe)) || h.help.st === 'back' || !h.help.rig)) { h.help = null; h.rest = 2; }
  if (!h.help && dP < 13 && alive && (h.look = (h.look || 0) - dt) <= 0) { h.look = 0.5; const e = threat(h); if (e) { if (h.tg) release(h); h.help = e; if (!(h.hs > G.time)) { h.hs = G.time + 14; say(h, pick(HELP), 2.4); } } }
  if (h.tg && (h.tg.st === 'dead' || !h.tg.rig || h.tg.duel !== h)) { release(h); h.rest = rnd(5, 11); h.kills++; if (dP < 16 && random() < 0.4) say(h, pick(DONE), 2.4); }
  if (!h.tg && !h.help && h.rest <= 0) { const e = h.kills < 6 ? prey(h) : null; if (e) { h.tg = e; e.duel = h; e.dt = 0; e.dcd = 1; } else { h.rest = rnd(3, 7); h.kills = max(0, h.kills - 1); const a = rnd(0, 6.283); h.wx = h.hx + cos(a) * 9; h.wz = h.hz + sin(a) * 9; } }
  const e = h.help || h.tg; h.guard = !!e;
  if (e) {
    const d = hypot(e.x - h.x, e.z - h.z), R = e.c.r + 1.25, danger = h.help && e.st === 'wind' && e.at?.big; if (h.s === 'idle' && d < R + 0.5 && h.cd <= 0 && !danger) { h.s = 'atk'; h.t = 0; h.hit = 0; h.n = (h.n + 1) % 4; }
    if (h.s === 'atk') { move(h, h.x, h.z, 0, dt, atan2(e.x - h.x, e.z - h.z)); if (!h.hit && h.t > 0.26) { h.hit = 1; if (e.st !== 'dead' && !e.inv && d < R + 1 && strike(h, e, Math.round(max(1, h.help ? e.max * (e.c.big ? 0.003 : h.grp > 0 ? 0.075 : 0.05) : e.max * rnd(0.09, 0.15))), !(h.grp > 0) && (h.help || e.hitT > G.time - 20) ? 1 : 0)) (h.grp > 0 ? G.kill(e) : down(e, h)); } }
    else { const far = d > R + (h.go ? 0.1 : 0.6); h.go = far; const l0 = h.x, l1 = h.z; move(h, e.x, e.z, h.s === 'hit' ? 0 : danger && d < 6 ? 0.01 : far ? 5 : 0, dt); if (danger && d < 6) { h.x -= sin(h.dir) * 4.5 * dt; h.z -= cos(h.dir) * 4.5 * dt; } if (far && hypot(h.x - l0, h.z - l1) < dt * 0.8) { if ((h.stuck += dt) > 2.5) { h.stuck = 0; release(h); h.help = null; h.rest = 3; } } else h.stuck = 0; }
  } else if (h.grp > 0) { const far = dP > (h.go ? 2.4 : 3.8); h.go = far; move(h, P.x, P.z, far ? (dP > 9 ? 9.6 : 5.6) : 0, dt, far || h.wave > 0 ? undefined : h.dir); }
  else { const l = hypot(h.wx - h.x, h.wz - h.z), go = l > 1 && h.wave <= 0; const l0 = h.x, l1 = h.z; move(h, h.wx, h.wz, go ? 2.3 : 0, dt, h.wave > 0 ? atan2(P.x - h.x, P.z - h.z) : go ? undefined : h.dir); if (go && hypot(h.x - l0, h.z - l1) < dt * 0.6 && (h.stuck += dt) > 1.5) { h.stuck = 0; h.wx = h.x; h.wz = h.z; } }
}
function down(e, h) { const a = atan2(e.x - h.x, e.z - h.z); e.st = 'dead'; e.t = 0; e.hp = 0; e.duel = null; e.dir = a + Math.PI; e.kx = sin(a) * 7; e.kz = cos(a) * 7; e.vy = 3.6; e.y = max(e.y || 0, 0.01); e.spin = rnd(-1, 1); A.mob(e.k, 'die', e.x, e.z, e.vp || 1); G.fx.spark(e.x, 0.8, e.z, e.c.blood, 12, 3, 0.18, 3, 0.7, 5); }

// Gezginle dövüşen yaratık: oyuncuya bakmaz, ona zarar vermez. Oyuncu vurursa düelloyu bırakıp ona döner
export function duel(e, dt) {
  const h = e.duel, d = hypot(h.x - e.x, h.z - e.z); if (!h.on || h.tg !== e || d > 30 || e.hitT > G.time - 0.3) { e.duel = null; if (h.tg === e) h.tg = null; e.at = null; e.st = e.hitT > G.time - 0.3 ? 'chase' : 'idle'; e.t = 0; return false; }
  let v = 0; e.dir += turn(atan2(h.x - e.x, h.z - e.z), e.dir) * min(1, dt * 7); const R = e.c.r + 1.2; e.dcd -= dt;
  if (e.st === 'wind') { if (e.t >= e.dur) { e.st = 'rec'; e.t = 0; e.dur = 0.7; if (d < R + 1.2) { A.strike(e.k, null, e.x, e.z); if (random() < 0.55 && h.s !== 'atk') { h.s = 'hit'; h.t = 0; const a = atan2(h.x - e.x, h.z - e.z); h.kx = sin(a) * 3; h.kz = cos(a) * 3; } else G.fx.spark((h.x + e.x) / 2, 1.1, (h.z + e.z) / 2, '#ffe0a0', 5, 2.4, 0.13, 2, 0.3, 3); } } }
  else if (e.st === 'rec') { if (e.t >= e.dur) { e.st = 'chase'; e.t = 0; e.dcd = rnd(0.9, 2); } }
  else if (d > R + 0.4 && d < 9) { e.st = 'chase'; v = e.c.speed * 0.8; } else if (d < 9) { e.st = 'chase'; if (e.dcd <= 0) { e.st = 'wind'; e.t = 0; e.dur = 0.6; e.at = { p: 'stab', rec: 0.7 }; } }
  e.kx *= exp(-8 * dt); e.kz *= exp(-8 * dt); e.vx = sin(e.dir) * v; e.vz = cos(e.dir) * v; e.x += (e.vx + e.kx) * dt; e.z += (e.vz + e.kz) * dt; e.spd = v; e.mv = v ? 1 : 0; if (e.rig) e.walk += dt * min(17, v * cadence(e.k, e.rig, e.mb || 0)); collide(e, e.c.r * 0.8); return true;
}
export function update(dt) {
  if (G.mode !== 'play' || G.paused || G.dev?.s) return; if (G.run || G.tut) { for (const h of crew) if (h.on) off(h, true); return; }
  if (G.ev) { for (const h of crew) if (h.on && !(h.grp > 0)) off(h, true); } else if ((next -= dt) <= 0) { next = rnd(5, 11); if (crew.filter((h) => h.on).length < ACTIVE) { const h = pick(crew.filter((q) => !q.on)); if (h) enter(h); } }
  for (const h of crew) if (h.on) { hunt(h, dt); const d = hypot(h.x - G.P.x, h.z - G.P.z), v = h.on && d < (G.fr ? 46 : 30); h.r.root.visible = v; if (v) draw(h, dt); }
}
