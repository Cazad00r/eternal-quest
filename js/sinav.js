// 1.0'ın görev türleri: tören çemberi (hold), ışık taşıma (dash), meydan okuma (duel) ve hikâye zindanı (zindan). Sıra bulmacası ile iz sürme quest.js içinde, nesnelerle birliktedir.
import { V } from './yer.js';
import * as D from './data.js';
import { G, travelTo, clearField, free, heal, give } from './game.js';
import { mint, roll } from './esya.js';
import * as A from './audio.js';
import * as BN from './binek.js';
import * as SE from './sefer.js';
import { GUVERTE } from './kita.js';
import * as UI from './ui.js';
import * as SF from './sinif.js';
import { prop, unprop, ring, lvOf, count, fail, endEvent, active, mainDone } from './quest.js';

const { hypot, sin, cos, random, max, min, ceil } = Math, near = (x, z) => hypot(x - G.P.x, z - G.P.z);
export const R = 4.6; // tören çemberi
const YAPI = { hold: 1, dash: 1, duel: 1, zindan: 1 };
export const benim = (q) => !!YAPI[q.t];
const dil = (L) => L.map(([k, t]) => [k, SF.dil(t)]);

// ---------- Başlangıç ----------
export function spots(t) {
  if (G.ev || G.run) return; for (const a of active()) if (YAPI[a.q.t] && !a.s.ok && !!a.q.kita === !!V) t(...a.q.at, a.q.label || 'Meydan oku', () => basla(a), 1, 1);
  for (const q of D.QUESTS) if (q.t === 'duel' && !!q.kita === !!V && mainDone(q.id) && near(...q.at) < 8) { const w = kalan(q); t(...q.at, w ? `Hatıra dinleniyor, ${ceil(w / 60)} dk` : `Hatırayla dövüş: ${D.ENEMIES[q.boss].name}`, () => (w ? UI.toast('Bu hatıra henüz toparlanmadı') : duel({ q, s: null }, true)), 0.6); }
}
// Yenilen patronun hatırası on dakikada bir yeniden çağrılabilir, senin seviyene yükselir
const BEKLE = 600, kalan = (q) => max(0, (G.S.htr?.[q.id] || 0) + BEKLE - G.S.time);
function basla(a) { const { q } = a; if (q.t === 'duel') return UI.dialog(dil(q.intro), () => duel(a)); if (q.t === 'hold') return hold(a); if (q.t === 'dash') return dash(a); zindan(a); }
const q0 = (a) => a.q;
function duel(a, hatira) {
  if (G.ev) return; if (G.P.at) BN.off(); if (q0(a).gemi) SE.acil(); const { q } = a, at = q.gemi ? GUVERTE : q.at, o = q.gemi ? { x: at[0], z: at[1] - 12 } : free(at[0], at[1] - 5, 1.6), c = D.ENEMIES[q.boss];
  const zor = q.boss === 'nharos' && !hatira ? (G.S.sec?.aldric === 'af' ? { hpM: 0.88 } : { dmgM: 0.88 }) : {}; // Aldric için verilen karar son dövüşü etkiler
  const e = G.spawn(q.boss, hatira ? max(q.lv, G.S.lvl) : lvOf(q), o.x, o.z, { minion: false, hik: 1, aggro: 9, ...zor }); G.ev = { t: 'duel', a, q, hatira, L: [e], x: at[0], z: at[1] }; UI.banner(c.name, hatira ? 'Hatırası karşında' : 'Meydan okudun'); A.play('bigwarn'); G.fx.ring(o.x, o.z, 6, c.blood, 0.9); G.shake = 0.5; if (!hatira && q.boss === 'nharos') UI.toast(G.S.sec?.aldric === 'af' ? 'Aldric kapıyı tutuyor: Nharos\'un canı azaldı' : 'Aldric\'in asası elinde: Nharos daha zayıf vuruyor', 4200);
}
function hold(a) { const { q } = a; if (G.P.at) BN.off(); G.ev = { t: 'hold', a, q, x: q.at[0], z: q.at[1], p: 0, sab: 100, L: [], gap: 3, w: 0, ward: prop('ward', ...q.at) }; UI.banner('Tören', 'Işık halkasının içinde kal'); A.play('quest'); }
function dash(a) { const { q } = a; if (G.P.at) BN.off(); G.ev = { t: 'dash', a, q, i: 0, left: q.sure, L: [], gap: 0 }; durak(G.ev); UI.banner('Işık elinde', 'Kordan kora koş, sönmesine izin verme'); A.play('rare'); }
const durak = (e) => { const [x, z] = e.q.path[e.i]; e.ward = prop('isik', x, z); };
export function zindan(a) {
  const { q } = a; clearField(); const [x, z] = D.ISLE; G.run = { t: 0, q, a, w: 0, gap: 2, L: [], t0: G.S.time, lvl: lvOf(q), mod: ['', '', {}] }; travelTo(x, z + 5); UI.banner(q.yer, `${q.waves.length} oda`); A.play('portal');
}
export function odul(r) { const w = r.q.waves.flat().filter((k) => typeof k === 'string'); for (let i = 0; i < 2; i++) give(mint(roll(w[w.length - 1 - i] || w[0], 1.8), r.lvl, 1 + i)); }

// ---------- Kareler ----------
export function update(dt, e) {
  const P = G.P, fx = G.fx;
  if (e.t === 'duel') { const m = e.L[0]; if (!m || m.st === 'dead') { const { a, q, hatira } = e; G.ev = null; if (hatira) { (G.S.htr ??= {})[q.id] = G.S.time; UI.banner('Hatıra dindi', 'On dakika sonra yeniden çağırabilirsin'); if (q.gemi) SE.don(); return; } return count(a); } if (near(e.x, e.z) > 38) return fail('Dövüş alanından ayrıldın'); m.aggro = max(m.aggro || 0, 2); return null; }
  if (e.t === 'hold') {
    const ic = near(e.x, e.z) < R; if (random() < dt * 26) { const a = random() * 6.283; fx.spark(e.x + cos(a) * R, 0.15, e.z + sin(a) * R, ic ? '#ffe08a' : '#ff8a6a', 1, 0.2, 0.17, 1.3, 0.8, -0.6); } if ((e.hl = (e.hl || 0) - dt) <= 0) { e.hl = 1.4; fx.ring(e.x, e.z, R, ic ? '#ffd76a' : '#ff8a6a', 1.2); }
    e.L = e.L.filter((m) => m.st !== 'dead'); for (const m of e.L) m.aggro = max(m.aggro || 0, 2);
    if (ic) { e.p += dt; e.sab = min(100, e.sab + dt * 12); } else e.sab -= dt * 16; if (e.sab <= 0) return fail('Tören yarım kaldı'); if (e.p >= e.q.sure) { const a = e.a; fx.ring(e.x, e.z, 8, '#ffe08a', 1); fx.spark(e.x, 1, e.z, '#ffe08a', 60, 4, 0.2, 5, 1, 3); A.play('rare'); endEvent(); return count(a); }
    if ((e.gap -= dt) <= 0 && e.L.length < 6) { e.w++; e.gap = 11; e.L.push(...ring(e.w % 2 ? e.q.foes : e.q.foes2 || e.q.foes, e.x, e.z, 10, lvOf(e.q))); A.play('bigwarn'); }
    return ['Tören', 100 * e.p / e.q.sure];
  }
  if (e.t === 'dash') {
    if (P.at && P.at.s !== 'off' && P.at.s !== 'call') return fail('Işık at üstünde söndü'); const o = e.left; e.left -= dt; if (random() < dt * 30) fx.spark(P.x + (random() - 0.5) * 0.4, 1.5, P.z + (random() - 0.5) * 0.4, '#ffd070', 1, 0.3, 0.2, 1.2, 0.6, -0.8); if (ceil(o) !== ceil(e.left)) UI.quest(); if (e.left <= 0) return fail('Işık söndü. Kordan yeniden alabilirsin');
    const [x, z] = [e.ward.x, e.ward.z]; if (near(x, z) < 2.6) { unprop(e.ward); e.ward = null; e.i++; e.left = min(e.q.sure + 4, e.left + (e.q.ek || 8)); fx.ring(x, z, 3.4, '#ffd070', 0.6); fx.spark(x, 0.8, z, '#ffd070', 26, 3, 0.18, 4, 0.7, 3); A.play('rare'); heal(P.max * 0.05); if (e.i >= e.q.path.length) { const a = e.a; endEvent(); return count(a); } durak(e); UI.quest(); }
    return ['Işık', 100 * e.left / e.q.sure];
  }
  return null;
}
export const hedef = (q) => { const e = G.ev; if (e?.q === q) { if (e.t === 'dash' && e.ward) return [e.ward.x, e.ward.z]; if (e.t === 'duel' && e.L[0]) return [e.L[0].x, e.L[0].z]; } return q.at; };
export const yazi = (q) => { const e = G.ev; if (e?.q !== q) return q.goal; return e.t === 'dash' ? `Sıradaki kora koş ${e.i}/${q.path.length}, ${ceil(e.left)} sn` : e.t === 'hold' ? 'Halkanın içinde kal' : q.goal; };
