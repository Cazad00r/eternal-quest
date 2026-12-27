// Boss hamleleri: her büyük boss, canı azaldıkça kendine özgü üç sınavdan geçirir.
//   sığınak: bütün alan yıkılır, yalnız mavi halkalar güvenlidir    damga: ayağının altında art arda patlayan izler
//   bağlı: yardımcıları ayaktayken zarar görmez                      kır: güç toplar, süresinde yeterince vurulmazsa iyileşir ve öfkelenir
import * as A from './audio.js';
import * as UI from './ui.js';
import { YET } from './denge.js';
import { blocked } from './world.js';
import { ezici, G, spawnMinion, stun, tehlike } from './game.js';

const { sin, cos, hypot, max, min, random, round } = Math;
export const HAMLE = {
  siginak: ['Yıkım', 'Mavi halkalardan birine gir', '#6fd0ff'], damga: ['Damga', 'Durma, ayağının altındaki izlerden kaç', '#ff9a4a'],
  bagli: ['Bağlı can', 'Önce yardımcılarını yen', '#ffd06a'], kir: ['Güç topluyor', 'Durmadan vur, gücünü kır', '#e07aff'],
};
/** Her boss'un sırası. Listede olmayan dev iki hamle yapar */
export const SIRA = {
  boss: ['damga', 'bagli', 'siginak'], king: ['damga', 'siginak', 'bagli'], warden: ['siginak', 'kir', 'damga'], echo: ['bagli', 'kir', 'damga'], lord: ['damga', 'kir', 'siginak'], cehennem: ['siginak', 'damga', 'kir'],
  titan: ['bagli', 'siginak', 'damga'], dokumaci: ['kir', 'bagli', 'siginak'], cantas: ['damga', 'bagli', 'siginak'], camyuru: ['kir', 'siginak', 'damga'], stormwing: [], isoldek: [], // son ikisinin perdeleri perde.js içindedir
};
const ESIK = [0.82, 0.62, 0.36, 0.2], FX = () => G.fx, sirasi = (e) => SIRA[e.k] || ['damga', 'siginak'];
const uygun = (e) => e.c.huy !== 'deniz' && e.lvl >= 6 && (!e.minion || e.run);
/** Boss çubuğunun altındaki yazı: [metin, 0-1 ilerleme] */
export function yazi(e) {
  if (e?.pz) return e.pz;
  const m = e?.bm; if (!m) return null; if (m.kir) return [`${HAMLE.kir[0]}: ${HAMLE.kir[1]}`, min(1, m.kir.n / m.kir.g)]; if (e.bag) return [`${HAMLE.bagli[0]}: ${HAMLE.bagli[1]} (${m.L.length})`, 0];
  if (m.sig) return [`${HAMLE.siginak[0]}: ${HAMLE.siginak[1]}`, min(1, m.sig.t / m.sig.s)]; if (m.dam > 0) return [`${HAMLE.damga[0]}: ${HAMLE.damga[1]}`, 0]; return null;
}
const duyur = (k) => { UI.banner(HAMLE[k][0], HAMLE[k][1]); A.play('bigwarn'); };
const YAP = {
  siginak(e, m) {
    const P = G.P, L = [], a0 = random() * 6.28; for (let i = 0; i < 24 && L.length < 2; i++) { const a = a0 + i * 0.7, r = 4.2 + (i % 4) * 0.8, x = P.x + cos(a) * r, z = P.z + sin(a) * r; if (blocked(x, z, 0.8) || hypot(x - e.x, z - e.z) > 12 || L.some((q) => hypot(q[0] - x, q[1] - z) < 4)) continue; L.push([x, z]); }
    if (!L.length) L.push([P.x, P.z]); const s = 3.5 - 0.25 * min(3, e.kad || 0); m.sig = { t: 0, s, L, k: 0 }; e.st = 'rec'; e.t = 0; e.dur = s + 0.5; e.roar = s; G.fx.warn({ kind: 'circle', x: e.x, z: e.z, r: 15, dur: s }); for (const [x, z] of L) G.fx.rune(x, z, 2.1, '#5fd0ff', s + 0.2);
  },
  damga(e, m) { m.dam = 5 + min(3, e.kad || 0); m.damT = 0.35; e.st = 'rec'; e.t = 0; e.dur = 0.9; e.roar = 0.8; },
  bagli(e, m) { m.L = []; const n = 2 + (e.kad > 2 ? 1 : 0); for (let i = 0; i < n; i++) { const a = i / n * 6.28 + 0.6; m.L.push(spawnMinion(e.c.call, max(1, e.lvl - 1), e.x + cos(a) * 4.6, e.z + sin(a) * 4.6, { hpM: 1.7, sc: 1.15, ...(e.run ? { run: 1 } : {}) })); } e.bag = true; m.bagT = 28; e.st = 'rec'; e.t = 0; e.dur = 1.2; e.roar = 1.1; },
  kir(e, m) { m.kir = { t: 5.2, n: 0, g: G.ST.atk * YET.kir * (1 - min(0.35, max(0, e.lvl - G.S.lvl) * 0.05)) }; e.st = 'rec'; e.t = 0; e.dur = 5.4; e.roar = 5.3; G.fx.rune(e.x, e.z, 3.4, '#c06aff', 5.2); A.charge('magic', e.x, e.z); },
};
function basla(e, m, k) { if (k === 'bagli' && !e.c.call) k = 'damga'; if (k === 'kir' && e.c.huy === 'canci') k = 'damga'; duyur(k); YAP[k](e, m); }
/** Perdeli patronlar hamleyi kendi zamanında çağırır */
export const hamle = (e, k) => basla(e, (e.bm ??= { i: 0 }), k);
/** true: bu karede boss kendi saldırısını yapmaz */
export function adim(e, dt, d) {
  if (!uygun(e)) return false; const m = (e.bm ??= { i: 0 }), P = G.P;
  if (P.state === 'dead') { if (e.bag || m.kir || m.sig) birak(e); return false; }
  if (e.st === 'back' || e.st === 'idle') { if (m.i || e.bag) birak(e); return false; }
  if (m.dam > 0 && (m.damT -= dt) <= 0) { m.damT = 0.62; m.dam--; tehlike({ src: e, kind: 'circle', x: P.x, z: P.z, r: 2.2, dur: 0.95, dmg: e.dmg * 0.75, drop: true, fire: e.k === 'lord' || e.k === 'cehennem', ice: e.c.fx === 'don', renk: e.c.shot || '#ff9a4a' }); }
  if (e.bag) {
    m.L = m.L.filter((q) => q.st !== 'dead'); m.bagT -= dt; for (const q of m.L) { q.aggro = 4; if (random() < dt * 26) { const u = random(); FX().spark(e.x + (q.x - e.x) * u, 1.1, e.z + (q.z - e.z) * u, '#ffd98a', 1, 0.1, 0.16, 0.2, 0.35, 0); } }
    if (!m.L.length || m.bagT <= 0) { e.bag = false; if (!m.L.length) { stun(e, 3.6); e.inv = false; FX().text(e.x, e.c.h + 0.9, e.z, 'BAĞ KOPTU', 'son', 26); FX().ring(e.x, e.z, 5, '#ffd06a', 0.7); A.play('parry', e.x, e.z); } }
  }
  if (m.kir) {
    const q = m.kir; q.t -= dt; e.t += 0; if (random() < dt * 40) { const a = random() * 6.28, r = 3.4; FX().spark(e.x + cos(a) * r, 0.4, e.z + sin(a) * r, '#d08aff', 1, 0.2, 0.2, 1, 0.5, 0, -cos(a) * 5, -sin(a) * 5); }
    if (q.n >= q.g) { m.kir = null; e.inv = false; stun(e, 4); FX().text(e.x, e.c.h + 0.9, e.z, 'GÜCÜ KIRILDI', 'son', 27); FX().shards(e.x, e.z, 2.4, 14, '#b06aff', 0.8, 1); A.play('parry', e.x, e.z); return false; }
    if (q.t <= 0) { m.kir = null; e.hp = min(e.max, e.hp + round(e.max * 0.07)); if (!e.rage) { e.rage = true; } FX().text(e.x, e.c.h + 0.9, e.z, 'GÜÇLENDİ', 'yara', 26); FX().ring(e.x, e.z, 8, '#c06aff', 0.8); UI.toast(`${e.c.name} iyileşti ve öfkelendi`); tehlike({ src: e, kind: 'circle', x: e.x, z: e.z, r: 6.5, dur: 0.7, dmg: e.dmg, renk: '#c06aff', big: 1 }); }
    e.dir = Math.atan2(P.x - e.x, P.z - e.z); return false;
  }
  if (m.sig) {
    const q = m.sig; q.t += dt; if ((q.k -= dt) <= 0) { q.k = 0.55; for (const [x, z] of q.L) FX().ring(x, z, 2, '#7fe0ff', 0.55); }
    if (q.t >= q.s) { m.sig = null; const ic = q.L.some(([x, z]) => hypot(P.x - x, P.z - z) < 2.35), uz = hypot(P.x - e.x, P.z - e.z) > 15.5; FX().ring(e.x, e.z, 16, '#ffb070', 0.9); FX().ring(e.x, e.z, 10, '#ffe0a0', 0.6); FX().spark(P.x, 0.3, P.z, '#ffb070', 40, 8, 0.24, 5, 0.7); A.play('slam', e.x, e.z); G.shake = max(G.shake, 0.7); if (!ic && !uz) ezici(0.62, e); else if (ic) { FX().text(P.x, 2.3, P.z, 'SIĞINDIN', 'kacin', 24); P.en = min(100, P.en + 20); } }
    return false;
  }
  const S = sirasi(e); if (e.st === 'chase' && !e.bag && m.i < S.length && e.hp < e.max * ESIK[m.i] && d < 14) { basla(e, m, S[m.i++]); return true; }
  if (e.st === 'chase' && e.kad > 1 && S.length && m.i >= S.length && !e.bag && e.hp < e.max * ESIK[3] && !m.son) { m.son = 1; e.rage = true; basla(e, m, S[(random() * S.length) | 0]); return true; }
  if (!e.rage && e.hp < e.max * 0.15) { e.rage = true; UI.toast(`${e.c.name} son gücüyle saldırıyor`); FX().ring(e.x, e.z, 6, '#ff5a3a', 0.8); A.play('bigwarn'); }
  return false;
}
export function yedi(e, n) { if (e.bm?.kir) e.bm.kir.n += n; }
export function oldu(e) { if (e.bm) { for (const q of e.bm.L || []) if (q.st !== 'dead') { q.st = 'dead'; q.t = 1; } e.bm = null; e.bag = false; } }
/** Dövüş yarıda kalınca hamleler baştan başlar */
export function birak(e) { oldu(e); e.bm = null; e.bag = false; }
