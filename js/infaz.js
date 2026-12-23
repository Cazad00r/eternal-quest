// Bitiriş vuruşları: güçlü yaratıkların dengesi vuruldukça bozulur. Dengesi bozulan sersemler; yanına gelip tek tuşla bitiriş yapılır.
// Kamera sallanmaz, yalnızca zaman kısa bir an ağırlaşır.
import * as A from './audio.js';
import * as QS from './quest.js';
import { G, foes, stun, kill, heal } from './game.js';
import { TIP } from './silah.js';
import { yildirim } from './sinif.js';
import { streak } from './serit.js';
import { H, blocked } from './world.js';
import * as BN from './binek.js';

const { sin, cos, atan2, hypot, min, max, random, round, PI } = Math;
export const guclu = (e) => e.k !== 'dummy' && !e.th && !e.c.still && !!(e.c.big || e.c.solid || e.c.elite || e.az || e.chest);
export const sinir = (e) => (e.c.big ? (e.c.boss ? 110 : 60) : e.chest ? 22 : 15);
// 0 sağlam, 1 bozuldu
export const denge = (e) => (e.sers && e.st === 'stun' ? 1 : min(1, (e.c.big ? e.poise : G.time - (e.denT || -9) > 6 ? (e.den = 0) : e.den || 0) / sinir(e)));
export function bozul(e, t) { stun(e, t); e.sers = 1; e.den = 0; e.kx = e.kz = 0; G.fx.text(e.x, e.c.h + 0.9, e.z, 'DENGESİ BOZULDU', '#ffd98a', 19, true); G.fx.ring(e.x, e.z, e.c.r + 1.8, '#ffd98a', 0.5); A.play('parry', e.x, e.z); }
export function sars(e, v) { if (!guclu(e) || e.c.big) return false; e.denT = G.time; e.den = (e.den || 0) + v; if (e.den < sinir(e)) return false; bozul(e, 2.3); return true; }

const erim = () => (G.P.W.uzak ? 5.5 : 3.4);
export function hazir() { const P = G.P; let b = null, bd = erim(); for (const e of foes()) { if (!e.sers || e.st !== 'stun') continue; const d = hypot(e.x - P.x, e.z - P.z) - e.c.r; if (d < bd) { bd = d; b = e; } } return b; }
export const spots = (t) => { const e = P0() && hazir(); if (e) t(e.x, e.z, 'Bitir', () => basla(e), 99); };
const P0 = () => ['idle', 'atk', 'block'].includes(G.P.state);

// ---------- Silaha göre duruşlar ve zamanlar ----------
// v: vuruş anları, son sonuncusu öldürücü olandır. ara: düşmana uzaklık, hop sıçrama, tur dönüş
const BAC = { legR: [0.5], legL: [-1.05], shinR: [0.75], shinL: [1.05] }, GER = { legR: [-0.5], legL: [0.3], shinR: [0.9], shinL: [0.7] };
const uc = (W, p, ek = {}) => ({ K: [[0, W.gard], [0.2, { ...p.a, ...GER }], [0.4, { ...p.a, ...GER }], [0.45, { ...p.b, ...BAC }], [0.74, { ...p.b, ...BAC }], [0.92, p.c], [1.12, W.gard]], v: [0.45], dur: 1.12, ara: 0.95, ...ek });
const T = {}; {
  const { kilic, balta, topuz, mizrak, hancer, yay, asa } = TIP, h = hancer.dizi.map((d) => d.p);
  T.kilic = uc(kilic, kilic.agir.p, { hop: [0.14, 0.45, 0.62] });
  T.balta = uc(balta, balta.dizi[2].p, { tur: [0.05, 0.36] });
  T.topuz = uc(topuz, topuz.dizi[2].p, { hop: [0.2, 0.45, 0.34] });
  T.mizrak = uc(mizrak, mizrak.agir.p, { ara: 1.9, v: [0.45, 0.72] });
  T.hancer = { K: [[0, hancer.gard], [0.12, h[0].a], [0.17, h[0].b], [0.25, h[1].a], [0.3, h[1].b], [0.4, h[3].a], [0.46, h[3].b], [0.56, { ...h[4].a, ...GER }], [0.68, { ...h[4].a, ...GER }], [0.73, { ...h[4].b, ...BAC }], [0.92, h[4].c], [1.12, hancer.gard]], v: [0.17, 0.3, 0.46, 0.73], dur: 1.12, ara: 0.7 };
  T.yay = uc(yay, yay.dizi[3].p, { ara: 2.3, hop: null, g: (t) => (t < 0.08 ? 0 : t < 0.45 ? min(1, (t - 0.08) / 0.24) : max(0, 1 - (t - 0.45) / 0.05)) });
  T.asa = uc(asa, asa.dizi[3].p, { ara: 2.0, v: [0.45, 0.6, 0.78] });
}
export const su = () => G.P.inf?.q;
export function basla(e) {
  const P = G.P; if (P.state === 'inf' || !e || e.st !== 'stun') return false; BN.off?.(); const q = T[Object.keys(TIP).find((k) => TIP[k] === P.W)] || T.kilic, a = atan2(P.x - e.x, P.z - e.z), r = e.c.r + q.ara; let x = e.x + sin(a) * r, z = e.z + cos(a) * r; if (blocked(x, z, 0.3)) { x = P.x; z = P.z; }
  P.inf = { e, q, n: 0, x0: P.x, z0: P.z, x, z, hp: e.hp }; P.state = 'inf'; P.t = 0; P.did = 0; P.dir = a + PI; P.inv = max(P.inv, q.dur + 0.35); P.buf = null; G.auto = null; e.dur = max(e.dur, e.t + q.dur + 0.4); G.foe = e; G.foeT = 5; G.fx.rune(e.x, e.z, e.c.r + 1.7, '#ffd98a', 1.1); A.play('draw'); return true;
}
const EB = { ates: ['#ff8a3a', '#ffc04a'], buz: ['#9fe4ff', '#e6f8ff'], simsek: ['#cfe0ff', '#ffe27a'] };
// Her karede: düşmanın yanına kayar, vuruş anlarında darbe iner. true dönünce biter
export function sur(dt) {
  const P = G.P, I = P.inf, { e, q } = I, fx = G.fx, k = min(1, P.t / (q.v[0] * 0.85)), u = k * k * (3 - 2 * k); P.x = I.x0 + (I.x - I.x0) * u; P.z = I.z0 + (I.z - I.z0) * u; P.dir = atan2(e.x - P.x, e.z - P.z);
  if (e.st === 'dead' && I.n < q.v.length) return true; const son = I.n === q.v.length - 1;
  // Son darbeden hemen önce zaman ağırlaşır
  if (son && !I.yav && P.t > q.v[I.n] - 0.09) { I.yav = 1; G.slow = 0.5; G.slowK = 0.26; }
  if (I.n < q.v.length && P.t >= q.v[I.n]) {
    const [c, c2] = EB[P.el] || ['#ffe0a0', '#fff6dc'], hy = min(1.7, e.c.h * 0.5), s = sin(P.dir), z = cos(P.dir), hx = e.x - s * e.c.r * 0.6, hz = e.z - z * e.c.r * 0.6; I.n++; const W = P.W; A.hit(e.c.mat, e.x, e.z, true, 0, P.wid, { tek: son ? 'crit' : null, el: P.el, uz: W === TIP.yay || W === TIP.asa }); e.flash = 0.13; e.fl = 1.5; e.hitD = PI;
    if (W === TIP.asa) { if (I.n === 1) { fx.shards(e.x, e.z, e.c.r + 0.8, 12, '#8fd6ff', 0.8, 1.6); A.play('iceslam', e.x, e.z); } else if (I.n === 2) { fx.spark(e.x, 0.4, e.z, '#ff8a3a', 34, 3.4, 0.42, 5, 0.6, -1); fx.flash(e.x, 1, e.z, '#ff9a4a', 5); A.cast('fire', e.x, e.z, true); } else yildirim(e.x, e.z); }
    else if (W === TIP.yay) { const y = H(P.x, P.z) + 1.2; for (const o of [-0.16, 0, 0.16]) streak([P.x, y, P.z], [P.x + sin(P.dir + o) * 9, y - 0.2, P.z + cos(P.dir + o) * 9], c2, { w: o ? 0.1 : 0.22, dur: 0.3 }); A.play('bow'); }
    else { fx.slash(P.x, P.z, P.dir, q.ara + e.c.r + 0.9, son ? 2.6 : 1.8, I.n % 2 ? 1 : -1, c, son ? 0.5 : 0.1, 1, son ? 1.4 : 0.3); A.swing(P.wid, son ? 3 : I.n % 3, son); if (W === TIP.mizrak || W === TIP.kilic) { const y = H(P.x, P.z) + 1; streak([P.x + s * 0.4, y, P.z + z * 0.4], [e.x + s * (e.c.r + 1.6), y, e.z + z * (e.c.r + 1.6)], c, { w: 0.24, dur: 0.3 }); } }
    fx.spark(hx, hy, hz, e.c.blood, son ? 34 : 12, 3, 0.2, 3, 0.6, 9, s * 4, z * 4); fx.spark(hx, hy, hz, c2, son ? 22 : 6, 6, 0.12, 3, 0.4, 6);
    if (son) {
      const atk = G.ST.atk, d = round(e.c.big ? min(atk * 9, e.max * (e.c.boss ? 0.12 : 0.16)) : e.max * 0.4 + atk * 5); e.hp -= d; e.sers = 0; fx.text(e.x, e.c.h + 0.2, e.z, d, '#ff4a26', 40, true, '#ffd23c'); fx.text(e.x, e.c.h + 1.15, e.z, 'BİTİRİŞ!', '#ffe9b0', 24, true);
      fx.flash(hx, hy, hz, c2, 4.4); fx.ring(e.x, e.z, e.c.r + 3, c, 0.6); fx.ring(e.x, e.z, e.c.r + 1.6, '#ffffff', 0.35); fx.scar(e.x, e.z, e.c.r + 0.9, 5); fx.puff(e.x, 0.2, e.z, '#a8946c', 8, 1.2, 3, 0.5, 0.9); if (W === TIP.balta || W === TIP.topuz) A.play('slam', e.x, e.z);
      heal(P.max * 0.08); P.en = min(100, P.en + 25); P.ult = min(100, P.ult + (G.S.lvl >= 4 ? 15 : 0)); QS.stat('inf'); QS.did('inf'); G.vib(60);
      if (e.hp <= 0) kill(e, { fin: true, heavy: true, inf: true }); else { e.t = max(0, e.dur - 0.7); const f = e.c.big ? 1 : 7; e.kx = s * f; e.kz = z * f; }
    }
  }
  return P.t >= q.dur;
}
// Gövdenin kendi çevresinde dönüşü (balta)
export const don = () => { const { q } = G.P.inf, t = G.P.t; if (!q.tur) return 0; const u = max(0, min(1, (t - q.tur[0]) / (q.tur[1] - q.tur[0]))); return u * u * (3 - 2 * u) * PI * 2; };
