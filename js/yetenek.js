// Yetenek dalları: her yetenek belli bir seviyede yollarından birini seçer. Yol değiştirmek bedelsizdir, üst basamaklar puan ister (dallar.js).
import * as A from './audio.js';
import * as EL from './element.js';
import { G, heal } from './game.js';
import * as KP from './kitap.js';
import { DAL, KAPI } from './dallar.js';

const { sin, cos, random, hypot, min, max, round } = Math;
const R = () => DAL[G.S.sinif] || DAL.savasci;
const open = (k) => G.S.lvl >= R()[k][0];
export const yol = (k) => (open(k) && G.S.yr?.[k]) || '';
// Açılmış basamak: 1, 2 ya da 3
export const kat = (k, v = G.S.yr?.[k]) => 1 + (G.S.yrs?.[k + '.' + v] || 0);
export const has = (k, v, n = 1) => yol(k) === v && (n < 2 || kat(k, v) >= n);
export const pick = (k, v) => { if (!open(k) || !R()[k][1][v]) return false; (G.S.yr ??= {})[k] = v; return true; };
export const waiting = () => Object.keys(R()).some((k) => open(k) && !G.S.yr?.[k]);
// Sıradaki basamak: null bitti, ok açılabilir mi
export function siradaki(k, v) { const n = kat(k, v); if (n > 2) return null; const [l, p] = KAPI[n]; return { n: n + 1, l, p, ok: G.S.lvl >= l && G.S.pts >= p && has(k, v) }; }
export function buyut(k, v) { const s = siradaki(k, v); if (!s?.ok) return false; G.S.pts -= s.p; (G.S.yrs ??= {})[k + '.' + v] = s.n - 1; return true; }
// Alınabilecek bir basamak var mı (karakter sekmesindeki nokta)
export const alinir = () => ['bash', 'spin', 'ult'].some((k) => yol(k) && siradaki(k, yol(k))?.ok);
export const harcanan = () => Object.values(G.S.yrs || {}).reduce((a, n) => a + (n > 0 ? KAPI[1][1] : 0) + (n > 1 ? KAPI[2][1] : 0), 0);
export function geriAl() { const n = harcanan(); G.S.pts += n; G.S.yrs = {}; return n; }
// Yolun yeteneğin bedeline etkisi: [enerji, bekleme]
export function bedel(a, s) { if (a === 'spin' && has('spin', 'd')) return [has('spin', 'd', 2) ? 0 : round(s.cost / 2), has('spin', 'd', 3) ? 2 : 3]; return [s.cost, (a === 'bash' && G.S.sinif === 'buyucu' && has('bash', 'c', 3) ? s.cd - 3 : s.cd) * KP.bekleme(a)]; }

let rain = 0, drop = 0, patlar = false; const SIRA = [];
const near = (r, x = G.P.x, z = G.P.z) => G.enemies.filter((e) => e.st !== 'dead' && !e.inv && hypot(e.x - x, e.z - z) - e.c.r < r);
export const sonra = (t, f) => SIRA.push([t, f]);
// ---------- Hasar emen kalkan ----------
export function kalkan(n, t, kir = false) { const P = G.P; P.kal = max(P.kal > 0 ? P.kal : 0, round(n)); P.kalM = max(P.kal, P.max * 0.12); P.kalT = max(P.kalT || 0, t); if (kir) patlar = true; }
// Gelen hasardan kalkanın payını düşer, kalan hasarı döndürür
export function em(d) { const P = G.P; if (!(P.kal > 0)) return d; const q = min(P.kal, d); P.kal -= q; if (P.kal <= 0) kirildi(); return d - q; }
function kirildi() { const P = G.P, fx = G.fx; P.kal = 0; P.kalT = 0; fx.ring(P.x, P.z, 3, '#bfe8ff', 0.4); fx.spark(P.x, 1, P.z, '#cfeaff', 22, 4, 0.16, 2, 0.5, 6); if (!patlar) return; patlar = false; if (P.state === 'dead') return; fx.shards(P.x, P.z, 3.4, 14, '#8fd6ff', 0.8, 1); fx.ring(P.x, P.z, 6, '#c8f0ff', 0.6); A.play('iceslam', P.x, P.z); vur?.({ mul: 3, r: 4.4, ang: 7, noen: true, noult: true, brk: true }); }
// Can verir; canın doluysa ve yolun üçüncü basamağı açıksa artan can kalkana döner
export function can(n, k, v) { const P = G.P, art = P.hp + n - P.max; heal(n); if (art > 0 && has(k, v, 3)) kalkan(min(P.max * 0.2, max(0, P.kal || 0) + art), 6); }
let vur = null;

// Kalkan Darbesi değince
const sars = (strike, stun, x, z, r, mul) => { const fx = G.fx; strike({ mul, r, ang: 7, heavy: true, noen: true }, x, z); for (const e of near(r, x, z)) if (!e.c.big && !e.th) stun(e, 1.6); fx.ring(x, z, r + 1.6, '#e0b070', 0.6); fx.scar(x, z, r * 0.88, 4); fx.puff(x, 0.2, z, '#a8946c', 9, 1.4, 3, 0.5, 0.9); A.play('slam', x, z); };
export function bash(strike, stun) {
  const P = G.P, fx = G.fx;
  if (has('bash', 'a')) { const r = has('bash', 'a', 2) ? 4.5 : 3.4; sars(strike, stun, P.x, P.z, r, 1.15); if (has('bash', 'a', 3)) { const { x, z } = P; sonra(0.5, () => sars(strike, stun, x, z, r + 0.4, 0.9)); } }
  if (has('bash', 'b')) siper();
}
export function siper() { const P = G.P; P.sip = has('bash', 'b', 2) ? 8 : 5; if (has('bash', 'b', 3)) heal(P.max * 0.08); G.fx.ring(P.x, P.z, 2.4, '#8fd6ff', 0.7); return P.sip; }
// Boğa Hücumu: süre boyunca ilerler, her yaratığa bir kez vurur
export const hucum = () => (has('bash', 'c') ? (has('bash', 'c', 2) ? 0.62 : 0.42) : 0);
export function hucumVur(cizgi, dt) {
  const P = G.P, fx = G.fx, S = (P.hvr ??= new Set()), n0 = S.size; cizgi({ mul: 1.8, brk: true, heavy: true }, P.x, P.z, P.dir, 1.5, 2.2, S);
  if (S.size > n0) { A.guard(); G.shake = max(G.shake, 0.2); } for (const e of S) if (!e.c.big && !e.c.still && !e.th && e.st !== 'dead' && hypot(e.x - P.x, e.z - P.z) < 2.2) { e.kx += sin(P.dir) * 60 * dt; e.kz += cos(P.dir) * 60 * dt; }
  if (random() < dt * 40) fx.puff(P.x, 0.2, P.z, '#b8a47c', 1, 0.8, 1.2, 0.5, 0.6); if (random() < dt * 50) fx.spark(P.x + sin(P.dir) * 0.8, 0.9, P.z + cos(P.dir) * 0.8, '#ffd27a', 2, 2.4, 0.16, 1, 0.35, 3);
}
export function hucumSon(strike, stun) { const P = G.P; P.hvr = null; if (has('bash', 'c', 3)) sars(strike, stun, P.x + sin(P.dir) * 1.2, P.z + cos(P.dir) * 1.2, 3.4, 1.3); }

export const turns = () => (has('spin', 'a') ? 6 : has('spin', 'd') ? 2 : 4);
// Gövdenin dönüşü: [süre, tam tur sayısı]
export const donus = () => (has('spin', 'd') ? [0.48, 2] : [0.88, 3]);
export const alevli = () => (has('spin', 'c') ? { el: 'ates', elp: 0.6, yk: has('spin', 'c', 3) } : null);
// Kristal Dönüşü'nün her turunda; n vurulan sayısı
export function spin(n, strike) {
  const P = G.P, fx = G.fx, son = P.did === turns();
  if (has('spin', 'b') && n) can(P.max * (has('spin', 'b', 2) ? 0.018 : 0.012) * min(5, n), 'spin', 'b');
  if (has('spin', 'a')) { const R0 = has('spin', 'a', 2) ? 9 : 6; for (const e of near(R0)) if (!e.c.big && !e.c.still && !e.th) { const dx = P.x - e.x, dz = P.z - e.z, d = hypot(dx, dz) || 1; if (d > 1.7) { const g = d > 6 ? 8 : 5; e.kx += dx / d * g; e.kz += dz / d * g; } } if (son && has('spin', 'a', 3)) { strike({ mul: 1.6, r: 4, ang: 7, noen: true, brk: true }); fx.shards(P.x, P.z, 3.2, 14, '#9a5bff', 0.9, 1); fx.ring(P.x, P.z, 5.6, '#c9a4ff', 0.5); A.play('slam', P.x, P.z); } }
  if (has('spin', 'c')) { for (let i = 0; i < 14; i++) { const a = i * 0.449 + P.did; fx.spark(P.x + sin(a) * 1.6, 0.8, P.z + cos(a) * 1.6, i % 3 ? '#ff7a2a' : '#ffc04a', 1, 0.6, 0.6, 0.8, 0.45, -1, sin(a) * 6, cos(a) * 6); } if (P.did === 1) A.cast('fire', P.x, P.z, true); if (son && has('spin', 'c', 2)) for (let i = 0; i < 5; i++) EL.tutustur(P.x + sin(i * 1.257) * 2.4, P.z + cos(i * 1.257) * 2.4, { zorla: 1, nesil: 1, t: 4 }); }
}
export function ult(stun) {
  const P = G.P, fx = G.fx;
  if (has('ult', 'a')) {
    const t = has('ult', 'a', 2) ? 4.5 : 3, L = []; for (const e of near(6.4)) { if (e.th) continue; if (e.c.big) { e.poise += 25; continue; } stun(e, t); L.push(e); fx.shards(e.x, e.z, 0.8, 6, '#6fc4ff', t - 0.4, 1); } fx.ring(P.x, P.z, 8, '#c8f0ff', 1); A.play('iceslam', P.x, P.z);
    if (has('ult', 'a', 3)) sonra(t - 0.3, () => { for (const e of L) if (e.st !== 'dead' && e.rig) { fx.spark(e.x, 0.8, e.z, '#d5f3ff', 16, 4, 0.18, 2.4, 0.5, 6); fx.ring(e.x, e.z, 2, '#c8f0ff', 0.35); vur?.({ mul: 1.8, r: 0.6, ang: 7, noen: true, noult: true, el: 'buz', elp: 0 }, e.x, e.z); } if (L.length) A.play('iceslam', P.x, P.z); });
  }
  if (has('ult', 'b')) { rain = has('ult', 'b', 2) ? 7 : 4; drop = 0.3; }
  if (has('ult', 'c')) kalkan(P.max * (has('ult', 'c', 2) ? 0.6 : 0.4), 8, has('ult', 'c', 3));
}
export function update(dt, strike) {
  const P = G.P, fx = G.fx; vur = strike;
  for (let i = SIRA.length - 1; i >= 0; i--) if ((SIRA[i][0] -= dt) <= 0) { const f = SIRA.splice(i, 1)[0][1]; if (P.state !== 'dead') f(); }
  if (P.kal > 0 && ((P.kalT -= dt) <= 0 || P.state === 'dead')) kirildi();
  if (P.sip > 0) { P.sip -= dt; if (random() < dt * 16) { const a = random() * 6.283; fx.spark(P.x + cos(a) * 0.7, 0.3 + random() * 1.4, P.z + sin(a) * 0.7, '#8fd6ff', 1, 0.2, 0.15, 0.7, 0.6, -0.4); } }
  if (rain <= 0 || P.state === 'dead') { rain = 0; return; } rain -= dt; if ((drop -= dt) > 0) return; drop = has('ult', 'b', 3) ? 0.2 : 0.33;
  const L = near(8.5), e = L.length && random() < 0.75 ? L[(random() * L.length) | 0] : null, a = random() * 6.283, r = 2 + random() * 4, x = e ? e.x : P.x + cos(a) * r, z = e ? e.z : P.z + sin(a) * r;
  fx.shards(x, z, 0.9, 7, '#9a5bff', 0.8, 1.5); fx.flash(x, 0.8, z, '#c9a4ff', 2.6); fx.ring(x, z, 2.2, '#9fd8ff', 0.4); fx.spark(x, 2.4, z, '#c9e8ff', 10, 1.6, 0.16, -3, 0.5, 3); A.play('cast', x, z); strike({ mul: 0.75, r: 2, ang: 7, noen: true, noult: true }, x, z);
}
export const guard = () => (G.P.sip > 0 ? 0.65 : 1);
export function temizle() { SIRA.length = 0; rain = 0; patlar = false; const P = G.P; P.kal = P.kalT = P.sip = 0; }
