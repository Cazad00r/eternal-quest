// Ateş, buz ve yıldırım: yaratığın üstündeki hâller ve birbirleriyle tepkimeleri.
// Islak + yıldırım: sıçrar ve çarpar. Islak + buz: hemen donar. Donmuş + ağır vuruş: parçalanır. Ateş: yakar, donu çözer, kuru otta yürür.
// Hâller (saniye): e.isl ıslak, e.yan yanma, e.usu üşüme, e.don donma, e.kan kanama. Yağmur, su, kar ve bölge bunları değiştirir.
import * as T from '../vendor/three.module.min.js';
import * as A from './audio.js';
import { G, stun, kill, foes, itemOf } from './game.js';
import { ITEMS, SOY } from './data.js';
import { H, surface, depth } from './world.js';
import * as GN from './gun.js';
import * as MV from './mevsim.js';
import * as QS from './quest.js';
import { bolt } from './serit.js';

const { max, min, random, hypot, round, sin, cos } = Math;
export const EL = { ates: { ad: 'Ateş', c: '#ff8a3a', ic: 'fire', yazi: 'Tutuşturur, buzu eritir, kuru otta yürür. Yağmurda zayıflar.' }, buz: { ad: 'Buz', c: '#9fe4ff', ic: 'ice', yazi: 'Yavaşlatır, ıslak düşmanı hemen dondurur. Donmuş düşman ağır vuruşla parçalanır.' }, simsek: { ad: 'Yıldırım', c: '#ffe27a', ic: 'bolt', yazi: 'Yakındakilere sıçrar. Islak düşmanda daha sert çarpar ve daha çok düşmana ulaşır.' } };
// Yaratığın doğası: çarpan 1'den büyükse zayıf, küçükse dayanıklı
const AT = { ates: { ates: 0.5, buz: 1.35, simsek: 1 }, buz: { ates: 1.35, buz: 0.5, simsek: 1.1 }, agac: { ates: 1.35, buz: 0.9, simsek: 1 }, su: { ates: 0.85, buz: 1.1, simsek: 1.3 }, tas: { ates: 0.9, buz: 1.15, simsek: 0.8 }, post: { ates: 1.15, buz: 1, simsek: 1 } };
export const KIND = { imp: 'ates', lord: 'ates', cehennem: 'ates', frostw: 'buz', iceg: 'buz', wisp: 'buz', warden: 'buz', karkurt: 'buz', kardev: 'buz', root: 'agac', boss: 'agac', shroom: 'agac', crab: 'su', leech: 'su', toad: 'su', king: 'su', drowned: 'su', yagmurcu: 'su', golem: 'tas', stone: 'tas', wolf: 'post', boar: 'post', bat: 'post', firtina: 'su', sazpusu: 'agac', fenerci: 'su', cancrab: 'su', leviathan: 'su', tuzheykel: 'tas', cantas: 'tas', camyuru: 'tas', karga: 'post', camkarinca: 'tas', camyuva: 'tas', aynapence: 'tas', zincirmaymun: 'post', yildirimkeci: 'post', boszirh: 'tas', zirhkol: 'tas', zirhbas: 'tas' };
for (const k in SOY) KIND[k] ??= KIND[SOY[k]];
export const doga = (e, el) => AT[KIND[e.k]]?.[el] ?? 1;
const zone = () => G.zone?.id, wetK = () => (G.run || zone() === 'kul' ? 0 : GN.now.rain), dry = (x, z) => !G.run && GN.now.rain < 0.15 && GN.now.wet < 0.35 && MV.kar(x, z) < 0.25 && surface(x, z, zone()) === 'grass' && zone() !== 'bog';
export const kuru = dry;
export const sonuk = (o) => (wetK() > 0.35 || depth(o.x, o.z) > 0.12 ? 0.8 : zone() === 'kul' ? 1.08 : 1);
export const silahEl = (it) => it && (it.el || ITEMS[it.id].elm) || null;
let sonS = '', sonT = 0; // aynı söz kalabalıkta bir kez yazılır
const say = (e, t, c) => { if (G.time > (e.sayT || 0)) { e.sayT = G.time + 0.5; if (t === sonS && G.time < sonT) return; sonS = t; sonT = G.time + 0.3; G.fx.text(e.x, e.c.h + 0.75, e.z, t, c, 19); } };
export const dot = (e, d, c) => { if (e.st === 'dead') return; d = max(1, round(d)); e.hp -= d; e.hitT = G.time; G.fx.text(e.x, e.c.h * 0.8, e.z, d, c, 14); if (e.hp <= 0) kill(e, { dot: 1 }); };
// Tepkime sayacı: görev ve başarı için. Arka arkaya gelenler tek sayılır
let tpT = 0; const tepki = () => { if (G.time < tpT) return; tpT = G.time + 0.6; QS.stat('tep'); QS.did('tep'); };
const ok = (e) => e.st !== 'dead' && !e.inv && e.k !== 'dummy' && !e.c.still;

// Vuruştan önce: hasar çarpanı. Donmuş yaratık ağır vuruşla parçalanır
export function once(e, a, el) {
  let m = 1; if (e.don > 0 && (a.heavy || a.fin || a.brk)) { m *= 1.8; e.par = 1; }
  if (e.crk > 0) m *= 1 + 0.06 * e.crk; if (!el) return m; m *= doga(e, el);
  if (el === 'simsek' && e.isl > 0) m *= 1.2; if (el === 'ates') { if (e.don > 0 || e.usu > 0) { m *= 1.25; } if (wetK() > 0.35) m *= 0.88; } if (el === 'buz' && zone() === 'buz') m *= 1.08; return m;
}
// Vuruştan sonra: hâl birikir ve tepkime olur
export function sonra(e, a, el, dmg, nth) {
  const fx = G.fx, big = e.c.big;
  if (a.kir) { e.crk = min(5, (e.crk || 0) + a.kir); e.crkT = 8; if (e.crk === 5 && !e.crkS) { e.crkS = 1; say(e, 'ZIRH KIRILDI', '#ffcf8a'); A.play('metal', e.x, e.z); } }
  if (a.kan && ok(e)) { e.kan = 4; e.kanD = max(e.kanD || 0, dmg * 0.11); }
  if (e.par) { e.par = 0; e.don = 0; e.usu = 0; e.donS = G.time + 4; parcala(e, dmg); }
  if (!el || !ok(e) || e.hp <= 0) return; const q = e.elk ??= {}, pw = a.elp ?? (a.heavy || a.fin || a.brk ? 1 : 0.34); q[el] = (q[el] || 0) + pw; const full = q[el] >= 0.99; if (full) q[el] = 0;
  if (el === 'ates') { if (e.don > 0 || e.usu > 0) { e.don = e.usu = 0; e.isl = 2; say(e, 'ERİDİ', '#ffc07a'); buhar(e); tepki(); } else if (full) yak(e, G.ST.atk * 0.2); if ((a.fin || a.heavy) && !nth) tutustur(e.x, e.z); }
  else if (el === 'buz') { e.usu = max(e.usu || 0, zone() === 'buz' || MV.kar(e.x, e.z) > 0.4 ? 4.5 : 3); if (e.yan > 0) { e.yan = 0; buhar(e); } if (full || e.isl > 0) { if (e.isl > 0) tepki(); dondur(e, e.isl > 0 ? 2 : 1.5); } }
  else if (full || (e.isl > 0 && G.time > (e.carT || 0))) carp(e, dmg, e.isl > 0);
}
const buhar = (e) => { G.fx.puff(e.x, e.c.h * 0.5, e.z, '#e8f0f4', 9, 1.1, 1.3, 1.4, 1, 0.5); A.play('steam', e.x, e.z); };
export function yak(e, dps, t = 4) { if (!ok(e)) return; if (e.isl > 0) { e.isl = 0; say(e, 'BUHAR', '#e8f0f4'); buhar(e); tepki(); return; } if (!(e.yan > 0)) say(e, 'TUTUŞTU', '#ff9a4a'); e.yan = max(e.yan || 0, t * (zone() === 'kul' ? 1.4 : wetK() > 0.35 ? 0.5 : 1)); e.yanD = max(e.yan > 0 ? e.yanD || 0 : 0, dps * doga(e, 'ates')); }
export function dondur(e, t = 1.5) {
  if (!ok(e)) return; e.usu = max(e.usu || 0, 3); if (e.c.big) { e.poise += 5; return; } if (G.time < (e.donS || 0)) return; t *= e.c.elite || e.c.solid || e.az || e.chest ? 0.65 : 1; e.isl = 0; e.don = t; e.donS = G.time + t + 4; e.y = 0; stun(e, t); say(e, 'DONDU', '#9fe4ff'); G.fx.shards(e.x, e.z, e.c.r * 0.8, 6, '#8fd6ff', t, 0.8); G.fx.ring(e.x, e.z, 1.6, '#c8f0ff', 0.4); A.play('freeze', e.x, e.z);
}
function parcala(e, dmg) {
  const fx = G.fx; tepki(); say(e, 'PARÇALANDI!', '#d5f3ff'); fx.shards(e.x, e.z, 1.7, 12, '#a8e4ff', 0.55, 1.1); fx.spark(e.x, 0.9, e.z, '#d5f3ff', 34, 6, 0.2, 4.5, 0.7, 9); fx.ring(e.x, e.z, 3, '#bfeaff', 0.45); fx.flash(e.x, 0.9, e.z, '#d5f3ff', 2.6); A.play('iceslam', e.x, e.z);
  for (const o of foes()) if (o !== e && ok(o) && hypot(o.x - e.x, o.z - e.z) < 2.8 + o.c.r) { o.usu = max(o.usu || 0, 3); dot(o, dmg * 0.35, '#bfeaff'); }
}
// Yıldırım: yakındakilere sıçrar. Islaksa daha çok yaratığa ve daha sert
export function carp(e, dmg, wet) {
  e.carT = G.time + 0.45; const n = wet ? 4 : 2, seen = new Set([e]); let c = e, k = wet ? 0.5 : 0.32; if (wet) { say(e, 'ÇARPILDI', '#ffe27a'); tepki(); } sars(e, wet ? 0.7 : 0.35); A.play('zap', e.x, e.z);
  for (let i = 0; i < n; i++) { let b = null, bd = wet ? 6 : 4.2; for (const o of foes()) { if (seen.has(o) || !ok(o)) continue; const d = hypot(o.x - c.x, o.z - c.z) - o.c.r; if (d < bd) { bd = d; b = o; } } if (!b) break; seen.add(b); bolt([c.x, H(c.x, c.z) + c.c.h * 0.55, c.z], [b.x, H(b.x, b.z) + b.c.h * 0.55, b.z], '#a8d4ff', { dur: 0.28 }); G.fx.flash(b.x, b.c.h * 0.5, b.z, '#bfe0ff', 1.6); G.fx.spark(b.x, b.c.h * 0.6, b.z, '#d8ecff', 8, 3, 0.1, 2, 0.3, 4); b.aggro = 6; sars(b, 0.35); dot(b, dmg * k * doga(b, 'simsek') * (b.isl > 0 ? 1.4 : 1), '#cfe6ff'); k *= 0.85; c = b; }
}
const sars = (e, t) => { if (!e.c.big && !e.c.still && e.st !== 'stun' && e.st !== 'dead') stun(e, t); };
export const islat = (e, t = 5) => { if (ok(e)) { e.isl = max(e.isl || 0, t); if (e.yan > 0) { e.yan = 0; buhar(e); } } };
// Donan hiç kıpırdamaz, üşüyen ağırlaşır
export const yavas = (e) => (e.don > 0 ? 0 : e.usu > 0 ? 0.62 : 1);
export const RENK = (e) => (e.don > 0 ? '#3a86b8' : e.usu > 0 ? '#1d4a66' : e.yan > 0 ? '#7a2c08' : null);

// ---------- Yürüyen alev ----------
const PN = 12, FN = 5, OT = []; let mesh, F;
export function init(fx) { mesh = fx.flames(Array.from({ length: PN * FN }, () => [0, -50, 0, 0])); F = mesh.geometry.attributes.f; F.setUsage(T.DynamicDrawUsage); mesh.visible = false; }
export function tutustur(x, z, o = {}) {
  if (OT.length >= PN || (!o.zorla && !dry(x, z)) || depth(x, z) > 0.02) return false; for (const p of OT) if (hypot(p.x - x, p.z - z) < 1.3) { p.t = max(p.t, 3); return false; }
  OT.push({ x, z, t: o.t || 4.5, T: 0, k: 0.3, y: 1.1 + random() * 0.6, nesil: o.nesil || 0, zorla: o.zorla, d: o.d || G.ST.atk * 0.2, h: Array.from({ length: FN }, (_, i) => { const a = i * 1.26 + random(), r = i ? 0.35 + random() * 0.45 : 0; return [cos(a) * r, sin(a) * r, 0.5 + random() * 0.45]; }) }); G.fx.scar(x, z, 1.35, 9); if (!o.nesil) A.play('fire', x, z); return true;
}
const wx = () => sin(G.time * 0.07), wz = () => cos(G.time * 0.05);
export function update(dt) {
  const rain = wetK(), fx = G.fx;
  for (const e of G.enemies) {
    if (e.st === 'dead' || e.k === 'dummy') continue; if (rain > 0.35) e.isl = max(e.isl || 0, 1.5); if (depth(e.x, e.z) > 0.12) e.isl = max(e.isl || 0, 3);
    if (e.isl > 0) { e.isl -= dt; if (random() < dt * 4) fx.spark(e.x + (random() - 0.5) * e.c.r, e.c.h * 0.7, e.z + (random() - 0.5) * e.c.r, '#9fd0e8', 1, 0.2, 0.08, 0, 0.5, 8); if (e.yan > 0 && rain > 0.35) e.yan -= dt * 2; }
    if (e.usu > 0) { e.usu -= dt; if (random() < dt * 5) fx.spark(e.x + (random() - 0.5) * e.c.r, e.c.h * random(), e.z + (random() - 0.5) * e.c.r, '#d5f3ff', 1, 0.2, 0.12, 0.2, 0.7, 1); }
    if (e.don > 0) { e.don -= dt; if (e.st !== 'stun') e.don = 0; }
    if (e.crkT > 0 && (e.crkT -= dt) <= 0) e.crk = e.crkS = 0;
    if (e.yan > 0) { e.yan -= dt; if (random() < dt * 16) fx.spark(e.x + (random() - 0.5) * e.c.r * 1.4, e.c.h * (0.3 + random() * 0.6), e.z + (random() - 0.5) * e.c.r * 1.4, random() < 0.5 ? '#ff9a3a' : '#ff5a1a', 1, 0.4, 0.26, 1.8, 0.45, -2); if ((e.yanT = (e.yanT || 0.5) - dt) <= 0) { e.yanT = 0.5; dot(e, e.yanD * 0.5, '#ffa04a'); } }
    if (e.st !== 'dead' && e.kan > 0) { e.kan -= dt; if ((e.kanT = (e.kanT || 0.5) - dt) <= 0) { e.kanT = 0.5; dot(e, e.kanD, '#ff7a6a'); fx.spark(e.x, e.c.h * 0.5, e.z, e.c.blood, 3, 0.8, 0.12, 1, 0.5, 8); } }
  }
  if (!OT.length) { if (mesh.visible) mesh.visible = false; return; }
  for (const p of OT) {
    p.t -= dt * (rain > 0.2 ? 3 : 1); p.T += dt; if (random() < dt * 5) fx.puff(p.x, 0.9, p.z, '#4a4038', 1, 0.9, 0.3, 1.1, 1.6, 0.22); if (random() < dt * 7) fx.spark(p.x + (random() - 0.5), 0.3, p.z + (random() - 0.5), '#ffb04a', 1, 0.4, 0.09, 2.4, 0.9, -1);
    if ((p.k -= dt) <= 0) { p.k = 0.5; for (const e of foes()) if (hypot(e.x - p.x, e.z - p.z) < 1.15 + e.c.r) { e.aggro = max(e.aggro || 0, 4); yak(e, p.d, 1.6); } }
    if (!p.zorla && p.y > 0 && (p.y -= dt) <= 0 && p.nesil < 3) { const a = Math.atan2(wx(), wz()) + (random() - 0.5) * 1.6; if (tutustur(p.x + sin(a) * 1.5, p.z + cos(a) * 1.5, { nesil: p.nesil + 1, d: p.d, t: 3.8 }) && !p.nesil) tepki(); if (random() < 0.45) tutustur(p.x + sin(a + 1.3) * 1.5, p.z + cos(a + 1.3) * 1.5, { nesil: p.nesil + 1, d: p.d, t: 3.2 }); }
  }
  for (let i = OT.length - 1; i >= 0; i--) if (OT[i].t <= 0) OT.splice(i, 1);
  let n = 0; for (const p of OT) { const g = min(1, p.T * 3, p.t * 1.4), y = H(p.x, p.z); for (const [a, b, s] of p.h) F.setXYZW(n++, p.x + a, y + 0.02, p.z + b, s * g); } mesh.geometry.instanceCount = n; F.needsUpdate = true; mesh.visible = n > 0;
}
export const temizle = () => { OT.length = 0; };
export const sayi = () => OT.length;
