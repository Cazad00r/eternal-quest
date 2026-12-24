// Eşya kuralları: rastgele ganimet, efsun ve dükkânlar. Oranların tamamı buradadır; eşya listesi data.js içinde.
// Eşya kaydı: { u kimlik, id şablon, r nadirlik (yoksa şablonunki), up artı, l seviye, a efsunlar: [tür, değer, kalite %] }
import { V } from './yer.js';
import * as D from './data.js';
import { G } from './game.js';
import { cesit, esle, uygun } from './sinif.js';
const { random, round, max, min, floor, abs } = Math, rnd = (a, b) => a + random() * (b - a);

export const rarOf = (it) => it.r ?? D.ITEMS[it.id].r;
// Şablonundan yüksek nadirlikte düşen eşyanın ana değerleri de yükselir
const RM = [1, 1.12, 1.26, 1.42, 1.6];
export const itemLvl = (it) => max(it.l || 0, D.ITEMS[it.id].lvl);
export function itemStat(it, k) {
  const d = D.ITEMS[it.id], b = d[k] || 0, m = ['atk', 'def', 'hp'].includes(k) ? round(b * D.scaleItem(itemLvl(it), d.lvl) * (RM[rarOf(it)] / RM[d.r]) * (1 + it.up * 0.12) + (b ? it.up * 0.6 : 0)) : d.slot === 'ring' || d.slot === 'neck' ? b * (1 + it.up * 0.07) : b;
  let x = 0; for (const [n, v] of it.a || []) if (n === k) x += v; return round((m + x) * 10) / 10;
}
export const itemName = (it) => { if (it.h?.ad) return it.h.ad; const p = (it.a || []).find((q) => q[1] > 0 && D.AFFIX[q[0]]); return (p ? D.AFFIX[p[0]][0] + ' ' : '') + D.ITEMS[it.id].name; };
const W = { atk: 3, def: 3, hp: 0.5, crit: 1.5, en: 4, spd: 1, ls: 5, cdr: 1.2, gf: 0.2, cd: 0.6, el: 0.5, xp: 0.3, rg: 2.5, dr: 4 };
// Takılı takım parçaları: { takım: parça sayısı }
export const setCount = (eq = G.S.eq) => { const o = {}, seen = new Set(); for (const k in eq) { const it = G.S.inv.find((i) => i.u === eq[k]), t = it && D.SETOF[it.id]; if (t && !seen.has(it.id)) { seen.add(it.id); o[t] = (o[t] || 0) + 1; } } return o; };
export const score = (it) => { let s = 0; if (it) for (const k in W) s += itemStat(it, k) * W[k]; return s; };

// ---------- Efsun satırları ----------
export const LINES = 5; // bir eşyada en çok kaç efsun olur
const dec = (k) => (['en', 'ls', 'rg'].includes(k) ? 10 : 1);
const slots = { atk: ['weapon', 'ring', 'glove'], cd: ['weapon', 'ring', 'glove', 'neck'], el: ['weapon', 'ring', 'neck'], def: ['shield', 'head', 'chest', 'boots', 'glove'], dr: ['shield', 'chest', 'head', 'neck'], spd: ['boots', 'ring'], ls: ['weapon', 'ring', 'neck'] };
export const pool = (id) => Object.keys(D.AFFIX).filter((k) => !slots[k] || slots[k].includes(D.ITEMS[id].slot));
export const topOf = (k, L) => { const [, p, b = 1] = D.AFFIX[k]; return (b + p * L) * 1.15; };
// Kalite 0-100: çoğu satır ortalarda çıkar, uçlar enderdir
function line(k, L, neg, boost = 1) { const q = min(1, (random() + random()) / 2 * boost), v = topOf(k, L) * (0.58 + 0.42 * q) * (neg ? -rnd(0.35, 0.6) : 1), t = dec(k), s = neg ? -1 : 1; return [k, s * max(1 / t * (t > 1 ? 2 : 1), round(abs(v) * t) / t), neg ? 0 : round(q * 100)]; }
// Satırları baştan çeker. Olumsuz satır gelirse karşılığında bir olumlu satır güçlenir
export function rollLines(id, L, n, keep = []) {
  const K = pool(id).filter((k) => !keep.some((a) => a[0] === k)), o = [...keep]; let neg = 0;
  while (o.length < n && K.length) { const k = K.splice(random() * K.length | 0, 1)[0], bad = !neg && o.length > 0 && random() < 0.12; if (bad) neg = 1; o.push(line(k, L, bad)); }
  if (neg) { const c = o.filter((a) => a[1] > 0 && !keep.includes(a)); if (c.length) { const a = c[random() * c.length | 0], t = dec(a[0]); a[1] = round(a[1] * 1.3 * t) / t; } }
  return o.sort((a, b) => (b[1] > 0) - (a[1] > 0));
}
const count = (r) => min(LINES, D.AFFN[r] + (random() < 0.2 ? 1 : 0));
// Yuva sayısı nadirlikle artar; Normal eşya yuvasız çıkar, yuvası demircide açılır
const yuvaSay = (r) => (r < 1 ? 0 : r < 2 ? +(random() < 0.25) : r < 3 ? (random() < 0.12 ? 2 : +(random() < 0.55)) : r < 4 ? 1 + (random() < 0.4) : 2 + (random() < 0.35));
export function craft(id, l = 0, o = {}) {
  id = esle(id); const S = G.S, d = D.ITEMS[id], L = max(d.lvl, min(l || S.lvl, S.lvl)), r = o.r ?? d.r, it = { u: S.uid++, id, up: o.up || 0, nw: 1, l: L, a: o.plain ? [] : rollLines(id, L, count(r)) };
  if (r !== d.r) it.r = r; const yv = o.plain ? 0 : max(o.yv || 0, yuvaSay(r)); if (yv) it.s = Array(yv).fill(''); return it;
}

// ---------- Ganimet ----------
// Yaratığın türü şablonu, seviyesi ve zorluğu (0 sıradan, 1 seçkin, 2 patron) nadirliği ve artıyı belirler
const RW = [1, 0.85, 0.5, 0.25, 0.12];
export const roll = (k, boost) => cesit(cek(k, boost));
function cek(k, boost = 1) { const own = new Set(G.S.inv.map((i) => i.id)), L = D.LOOT[k], w = L.map((i) => RW[D.ITEMS[i].r] ** (1 / boost) * (own.has(esle(i)) ? 0.45 : 1)); let s = w.reduce((a, b) => a + b, 0) * random(); for (let i = 0; i < L.length; i++) if ((s -= w[i]) <= 0) return L[i]; return L[0]; }
export function mint(id, lvl, hard = 0) {
  id = esle(id); let r = D.ITEMS[id].r; if (!hard && r > 0 && r < 3 && random() < 0.35) r--; let p = 0.08 + 0.004 * lvl + [0, 0.12, 0.24][hard], up = 0; while (r < 4 && random() < p) { r++; p *= 0.6; }
  const q = random(), b = [1, 1.7, 2.6][hard]; up = hard === 2 && q < 0.04 ? 4 + (random() < 0.35) : q < 0.02 * b ? 3 : q < 0.07 * b ? 2 : q < 0.19 * b ? 1 : 0; return craft(id, lvl, { r, up });
}
// Yalnız tek bir yaratıktan düşen eşyalar ve düşme olasılığı. Şans, her yenilgide biraz artar
export const ONLY = {}; for (const id in D.ITEMS) if (D.ITEMS[id].only) (ONLY[D.ITEMS[id].only] ||= []).push(id);
export const onlyChance = (k) => { const S = G.S, id = ONLY[k] && esle(ONLY[k][0]); return !id ? 0 : S.inv.some((i) => i.id === id) ? 0.05 : 0.1 + 0.03 * min(12, S.kc[k] || 0); };
// Eşyanın düştüğü yerler (ayrıntı ekranı için)
const SRC = {}; for (const k in D.LOOT) for (const id of D.LOOT[k]) (SRC[id] ||= []).push(k); for (const k in ONLY) for (const id of ONLY[k]) (SRC[id] ||= []).unshift(k);
// Başka türün silahı da aynı yaratıklardan çıkar: listede yoksa savaşçı tablosundaki en yakın eşinin yeri gösterilir
export const sources = (id) => (SRC[id] || SRC[esle(id, 'savasci')] || []).map((k) => D.ENEMIES[k]?.name).filter(Boolean);
export const seller = (id) => (D.SHOP.silah.some((i) => esle(i) === id) ? 'Silahçı Steele' : D.SHOP.zirh.some((i) => esle(i) === id) ? 'Zırhçı Bastion' : '');

// ---------- Dükkân ----------
// Yalnız sade eşya satılır: Normal nadirlik, artısız, efsunsuz. Seviyesi beşer beşer oyuncuyla yükselir
export const tier = () => max(1, floor(G.S.lvl / 5) * 5);
export const goods = (k) => [...new Set(D.SHOP[k].map((id) => esle(id)))].map((id, i) => ({ u: -1 - i, id, up: 0, l: max(D.ITEMS[id].lvl, tier()), a: [] }));
const SF = { weapon: 1.25, chest: 1.2, shield: 1, head: 0.85, boots: 0.8, glove: 0.7, neck: 0.9 };
// Tuz Limanı'nda verdiğin karar tezgâha da işler: sözünü dinlediğin kişi sana indirim yapar
export const dost = (dukkan) => V === 1 && G.S.sec?.liman === (dukkan === 'silah' ? 'maeve' : 'corvin');
export const price = (it) => round((18 + 15 * itemLvl(it) ** 1.32) * (SF[D.ITEMS[it.id].slot] || 1) * (dost(D.ITEMS[it.id].slot === 'weapon' ? 'silah' : 'zirh') ? 0.75 : 1) / 5) * 5;
export const sellV = (it) => 6 + (4 + itemLvl(it)) * (1 + rarOf(it)) + it.up * 12;
export const scrapV = (it) => ({ iron: 1 + rarOf(it), dust: max(0, rarOf(it) - 2) });

// ---------- Efsuncu ----------
export const runeCost = () => 40 + 15 * G.S.lvl;
export const ADD = [1, 0.85, 0.65, 0.45, 0.28]; // kaçıncı satır eklenirken başarı şansı
export const addCost = (it) => ({ rune: 1, gold: 25 + 9 * itemLvl(it) + 20 * (it.a?.length || 0) });
export const mixCost = (it, lock) => ({ rune: 1 + lock, gold: 20 + 6 * itemLvl(it) });
export const wipeCost = (it) => ({ rune: 0, gold: 40 + 10 * itemLvl(it) });
export const elCost = (it) => ({ rune: 3, gold: 60 + 12 * itemLvl(it) }); // silaha element işleme
export const can = (c) => G.S.rune >= c.rune && G.S.gold >= c.gold;
const pay = (c) => { G.S.rune -= c.rune; G.S.gold -= c.gold; };
// Başarısız efsun yalnız taşı ve altını harcar; eşya ve var olan satırlar zarar görmez
export function addLine(it) { const c = addCost(it), n = it.a?.length || 0; if (n >= LINES || !can(c)) return null; pay(c); if (random() > ADD[n]) return false; it.a = rollLines(it.id, itemLvl(it), n + 1, it.a || []); return true; }
export function mixLines(it, lock) { const keep = (it.a || []).filter((_, i) => lock.has(i)), c = mixCost(it, keep.length); if (!it.a?.length || keep.length >= it.a.length || !can(c)) return null; pay(c); it.a = rollLines(it.id, itemLvl(it), it.a.length, keep); return true; }
export function setEl(it, k) { const c = elCost(it); if (D.ITEMS[it.id].slot !== 'weapon' || !can(c)) return null; pay(c); it.el = k; return true; }
export function wipeLine(it, i) { const c = wipeCost(it); if (!it.a?.[i] || !can(c)) return null; pay(c); it.a.splice(i, 1); return true; }
