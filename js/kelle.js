// Kelle ilanları: bir türden on iki yaratık avlayınca o türün adı bilinen azılısı ortaya çıkar. Lanetlidir, iyi ganimet bırakır.
// Kayıt: S.kel { d: gün, h: kalan ilan, k: seçilen tür, n: avlanan, s: 0 yok, 1 av sürüyor, 2 azılı ortada, x, z, l: seviye, a: ad sırası }
import * as D from './data.js';
import * as DG from './denge.js';
import { G, bolum, gainXp, save, spill } from './game.js';
import { mint, roll } from './esya.js';
import * as A from './audio.js';
import * as AZ from './azgin.js';
import * as LN from './lanet.js';
import * as UI from './ui.js';
import * as ZN from './zanaat.js';
import { blocked, zoneAt } from './world.js';

const { abs, floor, hypot, max, min, random, sin, cos } = Math, K = DG.KELLE, gun = () => floor(Date.now() / 864e5 + 0.125);
const AD = ['Gorefang', 'Ashmaw', 'Grimclaw', 'Duskbane', 'Hollowjaw', 'Ironhide', 'Redthorn', 'Skullsplit', 'Vilemaw', 'Stormhide', 'Blackspur', 'Dreadeye'];
let azili = null, bak = 0;
const S = () => G.S, d = () => { const k = (S().kel ??= {}); k.d ??= gun(); k.h ??= K.gun; k.s ??= 0; const f = gun() - k.d; if (f > 0) { k.h = min(K.en, k.h + f * K.gun); k.d = gun(); } else if (f < 0) k.d = gun(); return k; };
export const durum = () => d();
export const suren = () => (S()?.kel?.s > 0 ? S().kel : null);
export const ad = (k = d()) => `${AD[(k.a || 0) % AD.length]}`;
// Yalnız şu an kurulu olan kamplar: hikâye ilerleyince bir kısmı değişir
const kamplar = () => { const b = bolum(), Y = D.KAMP.filter((c) => b >= c[7]); return [...D.CAMPS.filter((c) => !Y.some((y) => hypot(y[4] - c[4], y[5] - c[5]) < 11)), ...Y].filter((c) => D.ENEMIES[c[0]] && !D.ENEMIES[c[0]].big); };
const yer = (k) => { const L = kamplar().filter((c) => c[0] === k); return L.sort((a, b) => abs((a[1] + a[2]) / 2 - S().lvl) - abs((b[1] + b[2]) / 2 - S().lvl))[0]; };
/** Bugünün üç ilanı: seviyene yakın türler, gün boyunca aynı kalır */
export function ilanlar() {
  const l = S().lvl, T = [...new Set(kamplar().map((c) => c[0]))].map((k) => [k, yer(k)]).sort((a, b) => abs(a[1][2] - l) - abs(b[1][2] - l)).slice(0, 6), o = []; let t = gun() % 9973 + 17;
  while (o.length < 3 && T.length) { t = (t * 211 + 37) % 9973; o.push(T.splice(t % T.length, 1)[0]); } return o.map(([k, c]) => ({ k, x: c[4], z: c[5], ad: D.ENEMIES[k].name, yer: zoneAt(c[4], c[5])?.name || 'açık arazi', lv: max(c[2], l) }));
}
export function al(k) { const q = d(), i = ilanlar().find((o) => o.k === k); if (!i || q.s || q.h < 1) return false; Object.assign(q, { h: q.h - 1, k, n: 0, s: 1, x: i.x, z: i.z, l: i.lv, a: (random() * AD.length) | 0 }); A.play('quest'); UI.banner('Kelle ilanı', `${K.av} ${i.ad} avla, azılısı ortaya çıksın`); UI.quest(); save(); return true; }
export function birak() { const q = d(); if (!q.s) return; q.s = 0; q.h = min(K.en, q.h + 1); if (azili) { azili.hik = 1; azili.st = 'dead'; azili.t = 9; azili = null; } UI.quest(); save(); }
export const yazi = () => { const q = d(); return q.s === 2 ? `${ad()} ortaya çıktı. Onu yen` : `${D.ENEMIES[q.k]?.name} avla, ${q.n}/${K.av}`; };
export function hedef() {
  const q = d(); if (q.s === 2) return azili && azili.st !== 'dead' ? [azili.x, azili.z] : [q.x, q.z]; let b = [q.x, q.z], bd = 1e9; for (const e of G.mobs) if (e.k === q.k && e.st !== 'dead' && !e.minion) { const r = hypot(e.x - G.P.x, e.z - G.P.z); if (r < bd) { bd = r; b = r < 9 ? [e.x, e.z] : [e.hx, e.hz]; } } return b;
}
export function oldu(e) {
  const q = S().kel; if (!q?.s) return; if (e.azl) { q.s = 0; azili = null; odul(e); return; } if (q.s !== 1 || e.k !== q.k || e.minion) return; q.n++;
  if (q.n >= K.av) { q.s = 2; const n = 14; for (let i = 0; i < n; i++) { const a = random() * 6.28, r = 8 + random() * 6, x = q.x + cos(a) * r, z = q.z + sin(a) * r; if (!blocked(x, z, 1.4)) { q.x = x; q.z = z; break; } } A.play('bigwarn'); UI.banner(`${ad(q)} ortaya çıktı`, `${zoneAt(q.x, q.z)?.name || 'Açık arazi'}. Yerine gitmek için görev panelindeki düğmeye bas`); save(); }
  UI.quest();
}
function odul(e) {
  const s = S(), l = e.lvl, L = [mint(roll(e.k, 2.2), l, 1, 1), mint(roll(e.k, 1.8), l, 1)]; spill(e.x, e.z, L, DG.kese(l, 14)); const kiv = l >= 14 ? 1 : 0; if (kiv) ZN.ekle('kivilcim', 1 + (random() < 0.5)); s.rune += 2; s.stat.kelle = (s.stat.kelle || 0) + 1; if (s.stat.kelle % 3 === 0) ZN.ekle('muhur', 1);
  gainXp(D.questPay({ lv: min(D.CAP, s.lvl), w: 0.09 }).xp); UI.banner('Kelle alındı', `+2 efsun taşı${kiv ? ', Mistik Kıvılcım' : ''}${s.stat.kelle % 3 === 0 ? ', Efendi Mührü' : ''}`); A.play('rare'); UI.quest(); save();
}
export function update(dt) {
  if ((bak -= dt) > 0) return; bak = 0.5; const q = S()?.kel; if (q?.s !== 2 || G.run) return; if (azili && G.mobs.includes(azili)) return;
  const P = G.P; if (P.state === 'dead' || hypot(P.x - q.x, P.z - q.z) > 42) return; const e = G.spawn(q.k, max(q.l || 1, S().lvl) + 1, q.x, q.z, { minion: false, hik: 1, azl: 1 }); if (!e) return; AZ.roll(e, (q.a || 0) % 3); if (e.az) { e.az.n = 1; e.c.name = `${ad(q)}, azılı ${D.ENEMIES[q.k].name}`; e.max = e.hp = Math.round(e.max * 1.6); if ((e.ln?.length || 0) < 2 && e.lvl > 5) { LN.kaldir(e); LN.ekle(e, LN.sec(2)); } } azili = e;
}
export const sifirla = () => { azili = null; };
export const bekleyen = () => { const q = d(); return !q.s && q.h > 0; };
