// Yoldaş kangal: oyuncunun yanında gezer, uzaktaki ganimeti toplayıp getirir, dolaşırken toprağa gömülü şeyleri bulur.
// Kampta kapana kısılmış hâlde bulunur (yan görev "tazi"); görev bitince oyuncuyla kalır.
import * as EV from './ev.js';
import { MAKE } from './mobs.js';
import { initRig, pose } from './models.js';
import { gait, cadence } from './anim.js';
import { H, collide, blocked } from './world.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import { G, take, save, settings, kill } from './game.js';
import { KUSAM } from './malzeme.js';
import * as ZN from './zanaat.js';
import * as KU from './kusam.js';
import * as D from './data.js';
import { kese } from './denge.js';

const { sin, cos, hypot, min, max, exp, abs, random, atan2, PI } = Math, SIZE = 0.92, angD = (a, b) => atan2(sin(a - b), cos(a - b)), rnd = (a, b) => a + random() * (b - a);
let scene, rig, o = null, dig = null, digT = 150, barkT = 0; const tied = [];
export const kit = () => rig;
const make = () => { const r = initRig(MAKE.kangal()); r.root.scale.setScalar(SIZE); r.root.visible = false; scene.add(r.root); return r; };
// ---------- Büyüme ----------
// Kayıt: S.dmn { x deneyim, t tasma, z zırh, k yeniden kaldırabileceği an (oyun saati) }. Ash ölmez, yemek istemez; birlikte dövüştükçe büyür
export const ESIK = [0, 50, 140, 280, 480, 760, 1120, 1580, 2150, 2850], EN = ESIK.length;
export const HUNER = [[1, 'Toplayıcı', 'Uzakta kalan ganimeti koşup getirir.'], [2, 'Keskin burun', 'Gömülü şeyleri daha sık bulur, içlerinden malzeme de çıkar.'], [3, 'Göz dağı', 'Dövüşte bir düşmanın önüne atılıp onu oyalar.'], [4, 'Isırık', 'Oyaladığı düşmanı ısırır. Isırığı seninle güçlenir.'], [5, 'Sadık dost', 'Düşersen seni ayağa kaldırır. Sonra bir süre dinlenir.'], [7, 'Taş kokusu', 'Toprağın altından ruh taşı da çıkarır.'], [9, 'Sürü başı', 'Göz dağı verirken yanındaki ikinci düşman da ona döner.']];
const dm = () => (G.S.dmn ??= { x: 0, t: 0, z: 0 });
export const sev = () => { const x = dm().x; let l = 1; while (l < EN && x >= ESIK[l]) l++; return l; };
export const pay = () => { const l = sev(); return l >= EN ? 1 : (dm().x - ESIK[l - 1]) / (ESIK[l] - ESIK[l - 1]); };
export const bekleme = () => max(120, 330 - 30 * max(0, sev() - 5) - (dm().z > 2 ? 60 : 0)), kalan = () => max(0, (dm().k || 0) - G.S.time);
export const isirik = () => (0.4 + 0.07 * max(0, sev() - 4)) * [1, 1, 1.5, 2][dm().t], oyalama = () => 3 + dm().z;
function buyu(n) { if (!own()) return; const a = sev(); dm().x += n; const b = sev(); if (b > a) { const h = HUNER.find((q) => q[0] === b); UI.banner(`Ash ${b}. seviye`, h ? `${h[1]}: ${h[2]}` : 'Isırığı güçlendi, seni daha sık ayağa kaldırır'); A.play('quest'); if (o) G.fx.ring(o.x, o.z, 2.6, '#ffe3a8', 0.8); } }
// Yenilen her yaratıktan payını alır
export const payAl = (e) => buyu(e.c.boss ? 30 : e.c.elite || e.th ? 10 : 2);
export function kusan(k) { const q = KUSAM[k][dm()[k]]; if (!q || !ZN.yeter(q[2]) || G.S.iron < q[3] || G.S.gold < q[4]) return false; ZN.harca(q[2]); G.S.iron -= q[3]; G.S.gold -= q[4]; dm()[k]++; giydir(); A.play('smith'); UI.sync(); save(); return true; }
const giydir = () => rig && KU.giy(rig, dm().t, dm().z);
// Oyalanan düşmanın döneceği yer
export const yer = () => o;
export const umut = () => !!o && own() && settings.tazi && sev() >= 5 && kalan() <= 0;
// Yere düşen oyuncuyu kaldırır: canının üçte biriyle, çevresindekileri sersemleterek
export function kaldir() {
  if (!umut()) return false; const P = G.P; dm().k = G.S.time + bekleme(); P.hp = Math.round(P.max * 0.35); P.inv = 2.2; P.psn = P.sl = 0; G.S.deaths = max(0, G.S.deaths - 1); o.st = 'gez';
  G.fx.ring(P.x, P.z, 5, '#ffe3a8', 0.9); G.fx.spark(P.x, 0.5, P.z, '#ffd98a', 40, 2, 0.18, 5, 0.9, 3); bark('Hav!'); A.play('level'); UI.banner('Ash seni bırakmadı', 'Ayağa kalk, dövüş bitmedi'); return true;
}
export const own = () => !!G.S?.sdn?.includes('tazi'), NAME = 'Ash';
export function init(sc) { scene = sc; rig = make(); KU.hazirla(rig); }
export function clear() { o = null; dig = null; if (rig) rig.root.visible = false; }

// st: gez (yanında), al (ganimete koşar), kaz (toprağı eşeler)
function put(r, q, dt, v, sit, w = 0) {
  q.m = (q.m || 0) + (min(1.1, (v / 7.5) ** 0.75) - (q.m || 0)) * (1 - exp(-8 * dt)); q.w = (q.w || 0) + dt * min(22, v * cadence('kangal', r, q.m)); q.sit = (q.sit || 0) + ((sit ? 1 : 0) - (q.sit || 0)) * min(1, dt * 5); const s = q.sit, g = gait('kangal', r, q.w, q.m, G.time, 5), p = { ...g.p, ...g.legs }, wag = sin(G.time * (v > 1 ? 9 : 14)) * (0.35 + 0.35 * s);
  p.tail = [0.55 + 0.35 * s, wag]; if (s > 0.02) { p.legR = p.legL = [-1.15 * s]; p.shinR = p.shinL = [1.25 * s]; p.armR = [0.42 * s]; p.armL = [0.42 * s]; p.head = [0.42 * s + sin(G.time * 0.7) * 0.08, sin(G.time * 0.45) * 0.5 * s]; } if (w) { p.armR = [-0.5 + sin(G.time * 22) * 0.6]; p.armL = [-0.5 - sin(G.time * 22) * 0.6]; p.head = [0.75, sin(G.time * 5) * 0.15]; }
  pose(r, p, min(1, dt * 22)); r.body.position.y = r.hip * (1 - 0.2 * s - (w ? 0.12 : 0)) + g.by; r.body.rotation.x = g.rx - 0.52 * s + (w ? 0.3 : 0); r.body.rotation.z = g.rz; const y = H(q.x, q.z); q.y = q.y == null || abs(y - q.y) > 1.5 ? y : q.y + (y - q.y) * min(1, dt * 14); r.root.position.set(q.x, q.y, q.z); r.root.rotation.y = q.d;
}
function run(q, x, z, sp, dt) { const dx = x - q.x, dz = z - q.z, d = hypot(dx, dz), v = min(sp, d * 4); if (d < 0.05) return 0; const k = min(1, v * dt / d); const n = { x: q.x + dx * k, z: q.z + dz * k }; collide(n, 0.28); const m = hypot(n.x - q.x, n.z - q.z) / max(dt, 1e-3); q.x = n.x; q.z = n.z; q.d += angD(atan2(dx, dz), q.d) * min(1, dt * 11); return m; }
const bark = (g) => { if (G.time - barkT < 1.1) return; barkT = G.time; A.play('havla', o?.x, o?.z); if (g && o) G.fx.text(o.x, 1.3, o.z, g, '#ffe3a8', 15); };
export function update(dt) {
  for (const q of tied) { const see = hypot(q.x - G.cx, q.z - G.cz) < 26 && !G.run; q.r.root.visible = see; if (see) { put(q.r, q, dt, 0, true); if (random() < dt * 0.25) A.play('havla', q.x, q.z); } }
  const P = G.P, on = own() && settings.tazi && G.mode !== 'title'; if (!on) { if (o) clear(); return; }
  if (!o) { o = { x: P.x - sin(P.dir) * 2, z: P.z - cos(P.dir) * 2, d: P.dir, st: 'gez', t: 0, a: 2.4 }; collide(o, 0.3); rig.root.visible = true; giydir(); }
  const far = hypot(o.x - P.x, o.z - P.z); if (far > 24) { o.x = P.x - sin(P.dir) * 3; o.z = P.z - cos(P.dir) * 3; collide(o, 0.3); o.st = 'gez'; o.l = null; dig = null; o.y = null; }
  o.t += dt; const foe = G.enemies.some((e) => dovuste(e) && hypot(e.x - P.x, e.z - P.z) < 11), pv = hypot(P.x - (o.px ?? P.x), P.z - (o.pz ?? P.z)) / max(dt, 1e-3); o.px = P.x; o.pz = P.z; let v = 0, sit = false, w = 0;
  if (P.state === 'dead' && umut()) o.st = 'uyan';
  if (o.st === 'uyan') { if (P.state !== 'dead') o.st = 'gez'; else { const d = hypot(P.x - o.x, P.z - o.z); if (d > 1.1) v = run(o, P.x, P.z, 12, dt); else { o.d += angD(atan2(P.x - o.x, P.z - o.z), o.d) * min(1, dt * 9); w = 0.6; } } }
  else if (o.st === 'oya') v = oyala(P, dt);
  else if (o.st === 'gez') {
    if (foe && sev() >= 3 && P.state !== 'dead' && G.time > (o.sonra || 0) && (o.he = hedef(P))) { o.st = 'oya'; o.t = 0; o.dis = 0; }
    // Ganimet: yere düşüp durulmuş, oyuncunun kendi alamadığı uzaklıktakiler
    const l = o.st === 'gez' && G.loot.find((q) => !q.dead && !q.key && q.t > 0.9 && !(q.t < (q.wait || 0)) && hypot(q.x - P.x, q.z - P.z) < (dm().t ? 17 : 13) && hypot(q.x - P.x, q.z - P.z) > 1.4); if (l) { o.st = 'al'; o.l = l; o.t = 0; }
    else if (o.st === 'gez') {
      const ev = foe ? null : EV.kopek(), L = [atan2(o.x - P.x, o.z - P.z)][0], R = foe ? 4.2 : 1.9; if (pv > 0.8) o.a = P.dir + PI + (sin(P.dir * 3 + o.t * 0.2) > 0 ? 0.7 : -0.7); else if (far < R * 0.6 || far > R + 1.4 || foe) o.a = L; const d = hypot(P.x + sin(o.a) * R - o.x, P.z + cos(o.a) * R - o.z);
      if (ev) { const q = hypot(ev[0] - o.x, ev[1] - o.z); if (q > 0.35) v = run(o, ev[0], ev[1], max(2.4, q * 1.6), dt); else { sit = true; o.d += angD(ev[2], o.d) * min(1, dt * 3); } }
      else if (d > 0.7 || o.mv) { v = run(o, P.x + sin(o.a) * R, P.z + cos(o.a) * R, max(3.2, pv * 1.12, d * 2.2), dt); o.mv = d > 0.35; o.still = 0; } else { o.still = (o.still || 0) + dt; sit = o.still > 1.6; o.d += angD(atan2(P.x - o.x, P.z - o.z), o.d) * min(1, dt * 3); if (sit && random() < dt * 0.05) bark(); }
      if (foe && random() < dt * 0.45) bark();
      // Gömülü şey: yolculukta iki üç dakikada bir
      if (!foe && !G.run && !P.at && !P.fish && G.zone?.id !== 'koy' && pv > 1 && (digT -= dt) <= 0) { for (let i = 0; i < 10 && !dig; i++) { const a = P.dir + rnd(-0.9, 0.9), r = rnd(5, 8), x = P.x + sin(a) * r, z = P.z + cos(a) * r; if (!blocked(x, z, 0.8) && H(x, z) > -0.1) dig = { x, z, t: 0 }; } if (dig) { digT = rnd(140, 230) * (sev() > 1 ? 0.65 : 1) * [1, 0.8, 0.8, 0.6][dm().t]; o.st = 'kaz'; o.t = 0; bark('Hav!'); UI.toast(`${NAME} bir şeyin kokusunu aldı`); } else digT = 5; }
    }
  } else if (o.st === 'al') {
    const l = o.l, d = hypot(l.x - o.x, l.z - o.z); if (l.dead || o.t > 5 || far > 21) { o.st = 'gez'; o.l = null; }
    else { v = run(o, l.x, l.z, 10.5, dt); if (d < 0.75) { if (l.it) { if (take(l.it)) l.dead = true; else { l.wait = l.t + 12; } } else { G.S.gold += l.gold; l.dead = true; A.play('coin'); UI.sync(); } if (l.dead) { G.S.stat.tazi = (G.S.stat.tazi || 0) + 1; buyu(1); G.fx.spark(l.x, 0.5, l.z, '#ffe3a8', 6, 1.2, 0.1, 1.6, 0.4, 1); } o.st = 'gez'; o.l = null; } }
  } else if (o.st === 'kaz') {
    if (!dig || foe) { o.st = 'gez'; dig = null; } else { const d = hypot(dig.x - o.x, dig.z - o.z); if (d > 0.5 && !dig.t) { v = run(o, dig.x, dig.z, 7.5, dt); if (o.t > 6) { o.st = 'gez'; dig = null; } } else { dig.t += dt; w = 1; if (random() < dt * 14) G.fx.spark(o.x + sin(o.d) * 0.5, 0.15, o.z + cos(o.d) * 0.5, '#8a6a42', 2, 1.5, 0.12, 2, 0.5, 4); if (dig.t > 2.1) { find(dig); dig = null; o.st = 'gez'; } } }
  }
  put(rig, o, dt, v, sit, w); rig.root.visible = hypot(o.x - G.cx, o.z - G.cz) < 24;
}
// Oyuncunun üstüne gelen ya da vuran düşman
export const dovuste = (e) => e.st !== 'dead' && e.k !== 'dummy' && (e.aggro > 0 || e.st === 'chase' || e.st === 'wind' || e.st === 'act' || e.st === 'rec');
// Göz dağı: dövüşen en yakın, iri olmayan düşmanın önüne atılır
const uygun = (e) => e.st === 'chase' && !e.c.big && !e.c.still && e.k !== 'dummy' && !(e.oya > 0) && !e.duel;
function hedef(P) { let b = null, bs = 9; for (const e of G.enemies) if (uygun(e)) { const d = hypot(e.x - P.x, e.z - P.z) + (e === G.foe ? 3 : 0); if (d < bs) { bs = d; b = e; } } return b; }
function oyala(P, dt) {
  const e = o.he, son = () => { o.st = 'gez'; o.he = null; o.sonra = G.time + (o.dis ? (dm().z > 1 ? 9 : 13) : 1.5); }; if (!e || e.st === 'dead' || o.t > oyalama() + 3 || hypot(o.x - P.x, o.z - P.z) > 16) { son(); return 0; }
  const d = hypot(e.x - o.x, e.z - o.z), R = e.c.r + 1.1; if (!(e.oya > 0)) { if (o.t > 3.2 || (e.st !== 'chase' && o.dis)) { son(); return 0; } if (d < R + 1.4 && e.st === 'chase') { if (o.dis) { son(); return 0; } e.oya = oyalama(); o.dis = G.time + 0.7; bark('Hırrr!'); G.fx.ring(e.x, e.z, 1.6, '#ffe3a8', 0.5); if (sev() >= 9) { const q = G.enemies.find((n) => n !== e && uygun(n) && hypot(n.x - e.x, n.z - e.z) < 5); if (q) q.oya = oyalama(); } } }
  if (e.oya > 0 && sev() >= 4 && G.time > o.dis && d < R + 0.8) { o.dis = G.time + 1.25; isir(e); }
  const a = atan2(o.x - e.x, o.z - e.z) + (e.oya > 0 ? dt * 5 : 0), v = d > R + 0.5 || e.oya > 0 ? run(o, e.x + sin(a) * R, e.z + cos(a) * R, 11, dt) : 0; o.d += angD(atan2(e.x - o.x, e.z - o.z), o.d) * min(1, dt * 14); return v;
}
function isir(e) { const n = max(1, Math.round(G.ST.atk * isirik() * rnd(0.9, 1.1))); e.hp -= n; e.flash = 0.11; e.aggro = 7; G.fx.text(e.x, e.c.h + 0.1, e.z, n, '#ffd9a0', 19); G.fx.spark(e.x, 0.8, e.z, e.c.blood, 8, 1.8, 0.16, 2.4, 0.4, 9); A.strike('wolf', 'bite', e.x, e.z); if (e.hp <= 0) kill(e); }
function find(d) {
  const S = G.S, r = random(), l = sev(); buyu(12); G.fx.ring(d.x, d.z, 1.8, '#ffe3a8', 0.6); A.play('item'); S.stat.kazi = (S.stat.kazi || 0) + 1; let t;
  if (l >= 7 && random() < 0.16) { const k = `tas_${Object.keys(ZN.RUHLAR)[random() * 8 | 0]}1`; ZN.ekle(k); t = `+1 ${D.MATS[k].name}`; } else if (l >= 2 && random() < 0.3) { const L = Object.keys(D.MATS).filter((k) => D.MATS[k].mlz && !D.MATS[k].mdn && ZN.sayi(k)), k = L[random() * L.length | 0] || 'domuz_dis', n = 2 + (random() * 2 | 0); ZN.ekle(k, n); t = `+${n} ${D.MATS[k].name}`; } else
  if (r < 0.45) { const g = kese(S.lvl, rnd(4, 8)); S.gold += g; t = `+${g} altın`; } else if (r < 0.72) { const n = 2 + (random() * 3 | 0); S.iron += n; t = `+${n} demir`; } else if (r < 0.88) { S.rune++; t = '+1 Efsun Taşı'; } else { S.dust++; t = '+1 Yarık Tozu'; }
  G.fx.text(d.x, 1.2, d.z, t, '#ffd76a', 18); UI.sync(); save();
}
// Kapandaki kangal: görev nesnesinin yanında bekler, kurtarılınca köye döner
export function trap(x, z) { const q = { r: make(), x, z, d: 0.9, tazi: 1 }; tied.push(q); return q; }
export function free(q) { const i = tied.indexOf(q); if (i >= 0) { tied.splice(i, 1); scene.remove(q.r.root); } }
