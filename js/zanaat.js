// Zanaat kuralları: yaratık malzemesi düşer, Borin tarife göre eşya döver. Yuvalı eşyalara ruh taşı takılır, sökülür, birleştirilir.
// Kayıt: S.mlz { malzeme: adet }, S.ruh { taş: adet }, eşyada it.s = ['' boş yuva ya da taşın adı]
import * as D from './data.js';
import { VEREN, AILE, TARIF, RUH, TUR, TAS } from './malzeme.js';
import { G, save, restat, bagCount, BAG, give } from './game.js';
import { craft, itemLvl, rarOf } from './esya.js';
import { esle } from './sinif.js';
import * as A from './audio.js';
import * as UI from './ui.js';
const { random, min, max, hypot, abs, round } = Math;

export const sayi = (k) => (D.MATS[k]?.mlz ? G.S.mlz : G.S.ruh)[k] || 0;
export function ekle(k, n = 1) { const o = D.MATS[k].mlz ? G.S.mlz : G.S.ruh; o[k] = (o[k] || 0) + n; if (o[k] <= 0) delete o[k]; }
const var_ = (m) => Object.entries(m).every(([k, n]) => sayi(k) >= n), harca = (m) => { for (const k in m) ekle(k, -m[k]); };
export { var_ as yeter, harca, RUH as RUHLAR };

// ---------- Düşen malzeme ve taş ----------
const rastTas = (e) => { const L = Object.keys(RUH), t = TUR[e.k]; return t && random() < 0.4 ? t : L[random() * L.length | 0]; };
export function duser(e, hard) {
  const S = G.S, k = VEREN[e.k] || (e.th && VEREN[e.mob]); let y = 2.6;
  // Aynı malzemeye uzun süre rastlanmazsa bir sonraki yaratık kesin verir
  if (k) { const kac = hard === 2 ? 4 : hard ? 2 : random() < 0.5 || (G.mkuru = (G.mkuru || 0) + 1) > 2 ? 1 : 0; if (kac) { G.mkuru = 0; ekle(k, kac); G.fx.text(e.x, y, e.z, `+${kac} ${D.MATS[k].name}`, '#ffe0b0', 15); y += 0.45; S.stat.mlz = (S.stat.mlz || 0) + kac; } }
  if (e.lvl >= 4 && random() < (hard === 2 ? 1 : hard ? 0.55 : 0.025)) { const t = `tas_${rastTas(e)}${hard === 2 && random() < 0.35 ? 2 : 1}`; ekle(t); G.fx.text(e.x, y, e.z, `+1 ${D.MATS[t].name}`, D.MATS[t].c, 18, true); A.play('item'); if (!S.stat.tas) UI.toast('İlk ruh taşın! Çantanda yuvalı bir eşya seçip takabilirsin', 4200); S.stat.tas = (S.stat.tas || 0) + 1; }
}
// Malzemeyi veren en yakın kamp. Oyuncunun seviyesini çok aşanlar en sona kalır
export function avYeri(k) {
  const P = G.P, L = D.CAMPS.filter((c) => AILE[k][2].includes(c[0])); let b = null, bs = 1e9; for (const c of L) { const v = hypot(c[4] - P.x, c[5] - P.z) + max(0, c[1] - G.S.lvl - 1) * 400; if (v < bs) { bs = v; b = c; } }
  return b && { at: [b[4], b[5]], k: b[0], lv: b[1], ad: D.ENEMIES[b[0]].name };
}

// ---------- Zanaat ----------
export const tarifler = () => Object.entries(TARIF).map(([k, [id, m, iron, gold, dust]]) => ({ k, id: esle(id), m, iron, gold, dust }));
export const olur = (t) => { const S = G.S; return S.lvl >= D.ITEMS[t.id].lvl && S.gold >= t.gold && S.iron >= t.iron && S.dust >= t.dust && var_(t.m); };
export function dov(t) {
  const S = G.S; if (!olur(t)) return null; if (bagCount() >= BAG) { UI.toast('Çantan dolu, önce yer aç'); return null; }
  harca(t.m); S.gold -= t.gold; S.iron -= t.iron; S.dust -= t.dust; const it = craft(t.id, S.lvl, { yv: 1 }); give(it); S.stat.zan = (S.stat.zan || 0) + 1; A.play('smith'); save(); return it;
}

// ---------- Yuva ve ruh taşı ----------
export const enCok = (it) => [1, 1, 2, 2, 3][rarOf(it)];
export const acmaBedeli = (it) => { const n = it.s?.length || 0; return { gold: round((80 + 26 * itemLvl(it)) * (1 + n) / 10) * 10, dust: 1 + n * 2 + max(0, rarOf(it) - 2) }; };
export function yuvaAc(it) { const S = G.S, c = acmaBedeli(it); if ((it.s?.length || 0) >= enCok(it) || S.gold < c.gold || S.dust < c.dust) return null; S.gold -= c.gold; S.dust -= c.dust; (it.s ??= []).push(''); return true; }
const giyili = (it) => Object.values(G.S.eq).includes(it.u);
// Aynı eşyaya aynı türden iki taş takılmaz
export function tak(it, t) {
  const i = it.s?.indexOf(''); if (!it.s?.length) return 'Bu eşyada yuva yok'; if (i < 0) return 'Bütün yuvalar dolu. Önce birini çıkar'; if (sayi(t) < 1) return 'Bu taştan kalmadı'; if (it.s.some((q) => q && TAS[q].k === TAS[t].k)) return 'Bu eşyada aynı türden bir taş var';
  ekle(t, -1); it.s[i] = t; if (giyili(it)) restat(); return '';
}
export function sok(it, i) { const t = it.s?.[i]; if (!t) return false; it.s[i] = ''; ekle(t); if (giyili(it)) restat(); return true; }
export const bosalt = (it) => { it.s?.forEach((t, i) => { if (t) { it.s[i] = ''; ekle(t); } }); };
export const sonraki = (t) => (TAS[t].i < 3 ? `tas_${TAS[t].k}${TAS[t].i + 1}` : '');
export function birlestir(t) { const n = sonraki(t); if (!n || sayi(t) < 3) return ''; ekle(t, -3); ekle(n); return n; }
export const deger = (t) => { const q = TAS[t], [, , n, v, y] = RUH[q.k]; return { n, v: v[q.i - 1], y: y.replace(' %', '') }; };
// Takılı eşyalardaki taşlar niteliklere eklenir. sp: yüzdelikler
export function nitelik(eq, s, sp) { for (const k in eq) for (const t of G.S.inv.find((i) => i.u === eq[k])?.s || []) if (t && TAS[t]) { const { n, v } = deger(t); if (n in sp) sp[n] += v; else s[n] = (s[n] || 0) + v; } }
// Vurulan yaratığın türüne göre hasar çarpanı
export const avGucu = (ST, e) => 1 + min(40, ST['av_' + (TUR[e.k] || TUR[e.mob])] || 0) / 100;
