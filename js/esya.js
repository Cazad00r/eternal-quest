// Eşya kuralları: rastgele ganimet, efsun ve dükkânlar. Oranların tamamı buradadır; eşya listesi data.js içinde.
// Eşya kaydı: { u kimlik, id şablon, r nadirlik (yoksa şablonunki), up artı, l seviye, a efsunlar: [tür, değer, kalite %] }
import { V } from './yer.js';
import * as D from './data.js';
import { G } from './game.js';
import { cesit, esle, uygun } from './sinif.js';
import * as DG from './denge.js';
const { random, round, max, min, floor, abs } = Math, rnd = (a, b) => a + random() * (b - a);

export const rarOf = (it) => it.r ?? D.ITEMS[it.id].r;
// Şablonundan yüksek nadirlikte düşen eşyanın ana değerleri de yükselir
const RM = [1, 1.1, 1.21, 1.33, 1.47];
export const itemLvl = (it) => max(it.l || 0, D.ITEMS[it.id].lvl);
export function itemStat(it, k) {
  const d = D.ITEMS[it.id], b = d[k] || 0, m = ['atk', 'def', 'hp'].includes(k) ? round(b * D.scaleItem(itemLvl(it), d.lvl) * (RM[rarOf(it)] / RM[d.r]) * (1 + DG.arti(it.up)) + (b ? it.up * 0.6 : 0)) : d.slot === 'ring' || d.slot === 'neck' ? b * (1 + it.up * 0.07) : b;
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
  id = esle(id); const S = G.S, d = D.ITEMS[id], L = max(d.lvl, min(l || S.lvl, S.lvl)), r = o.r ?? min(3, d.r), it = { u: S.uid++, id, up: o.up || 0, nw: 1, l: L, a: o.plain ? [] : rollLines(id, L, count(r)) };
  if (r !== d.r) it.r = r; const yv = o.plain ? 0 : max(o.yv || 0, yuvaSay(r)); if (yv) it.s = Array(yv).fill(''); return it;
}

// ---------- Ganimet ----------
// Yaratığın türü şablonu, seviyesi ve zorluğu (0 sıradan, 1 seçkin, 2 patron) nadirliği ve artıyı belirler
const RW = [1, 0.85, 0.5, 0.25, 0.12];
export const roll = (k, boost) => cesit(cek(k, boost));
function cek(k, boost = 1) { const own = new Set(G.S.inv.map((i) => i.id)), L = D.LOOT[k], w = L.map((i) => RW[D.ITEMS[i].r] ** (1 / boost) * (own.has(esle(i)) ? 0.45 : 1)); let s = w.reduce((a, b) => a + b, 0) * random(); for (let i = 0; i < L.length; i++) if ((s -= w[i]) <= 0) return L[i]; return L[0]; }
/** Uzun şanssızlığın sayacı: e Efsanevisiz, m Mistiksiz geçen boss sayısı */
const say = () => (G.S.gnm ??= { e: 0, m: 0 });
/** hard: 0 sıradan, 1 seçkin, 2 boss, 3 dünya devi. kad: boss avının zorluk kademesi */
export const misSans = (hard, kad = 0) => (hard ? (DG.GAN.mis[hard] + DG.GAN.kmis[kad]) * (1 + max(0, (say().m || 0) - DG.GAN.misBas) * DG.GAN.misArt) : 0);
export const efsSans = (hard, kad = 0) => min(1, DG.GAN.efs[hard] + DG.GAN.kefs[kad]);
/** Yenilen her boss sayacı ilerletir; zor kademeler daha çok sayılır */
export const bossSay = (kad = 0) => { const q = say(); q.e = (q.e || 0) + 1; q.m = (q.m || 0) + 1 + kad; };
export function mint(id, lvl, hard = 0, kad = 0, enAz = 0) {
  id = esle(id); const q0 = say(), mist = random() < misSans(hard, kad); let r = min(2, D.ITEMS[id].r); if (!hard && r > 0 && random() < 0.4) r--; let p = 0.05 + 0.0025 * lvl + [0, 0.1, 0.24, 0.32][hard] + kad * 0.06, up = 0; while (r < 2 && random() < p) { r++; p *= 0.6; }
  // Adı Efsanevi olan parçalar biraz daha kolay Efsanevi çıkar. Dokuz boss boyunca hiç çıkmadıysa onuncusu verir
  if (random() < efsSans(hard, kad) * (D.ITEMS[id].r > 2 ? 1.5 : 1) || (hard > 1 && lvl >= 10 && q0.e >= DG.GAN.efSon)) r = 3; if (mist) r = 4; r = max(r, enAz); if (r > 2 && hard > 1) q0.e = 0; if (r > 3) q0.m = 0;
  const q = random(), b = [1, 1.7, 2.6, 3][hard]; up = hard > 1 && q < 0.01 ? 4 : q < 0.006 * b ? 3 : q < 0.03 * b ? 2 : q < 0.11 * b ? 1 : 0; return craft(id, lvl, { r, up });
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
export const price = (it) => round((20 + 14 * itemLvl(it) ** 1.3) * (SF[D.ITEMS[it.id].slot] || 1) * (dost(D.ITEMS[it.id].slot === 'weapon' ? 'silah' : 'zirh') ? 0.75 : 1) / 5) * 5;
export const sellV = (it) => round((1.5 + 0.25 * itemLvl(it)) * DG.SATIS[rarOf(it)] * (1 + it.up * 0.08));
// ---------- Vitrin ----------
// Dükkânın özel köşesi: üç günde bir değişen üç seçkin parça. Parası ağırdır, en iyileri Efendi Mührü de ister. Ayrılan parça sen alana dek bekler
const VR = [[2, 4.5, 0], [2, 5, 1], [3, 12, 3]], VK = { silah: ['weapon'], zirh: ['shield', 'head', 'chest', 'glove', 'boots', 'ring', 'neck'] }, donem = () => floor((Date.now() / 864e5 + 0.125) / 3);
export const vitrinGun = () => max(1, Math.ceil(3 - ((Date.now() / 864e5 + 0.125) % 3)));
export function vitrin(k) {
  const S = G.S, A = (S.vit ??= {}), v = A[k], d = donem(); if (v?.d === d && v.L?.length) return v.L; const o = (v?.L || []).filter((q) => q.ay && !q.al), L = []; VR.forEach((q, i) => { const y = o.find((e) => e.i === i) || yeniVitrin(k, i, new Set(L.map((e) => e.it.id))); if (y) L.push(y); }); A[k] = { d, L }; return L;
}
function yeniVitrin(k, i, var_) {
  const S = G.S, [r, kt, muhur] = VR[i], C = Object.keys(D.ITEMS).filter((id) => { const e = D.ITEMS[id]; return VK[k].includes(e.slot) && !e.only && !id.startsWith('z_') && uygun(id) && e.r >= 1 && e.r <= r && e.lvl <= S.lvl; }), en = max(...C.map((id) => D.ITEMS[id].lvl)), Y = C.filter((id) => D.ITEMS[id].lvl >= en - 14 && !var_.has(id)); if (!Y.length) return null;
  const it = craft(Y[random() * Y.length | 0], S.lvl, { r, yv: r - 1 }); for (let n = 0; n < 30 && (it.a.length < r || it.a.some((a) => a[1] < 0)); n++) it.a = rollLines(it.id, itemLvl(it), r); // vitrindeki parçanın kusurlu satırı olmaz
  return { i, it, muhur, gold: round(price({ ...it, a: [] }) * kt / 10) * 10 };
}
export function vitrinAl(k, i) { const S = G.S, q = vitrin(k).find((e) => e.i === i); if (!q || q.al || S.gold < q.gold || (S.mlz.muhur || 0) < q.muhur) return null; return q; }
export const scrapV = (it) => ({ iron: 1 + rarOf(it), dust: max(0, rarOf(it) - 2) });

// ---------- Efsuncu ----------
// Efsuncunun taşı sınırlıdır: günde üç tane, her biri bir öncekinden pahalı
const gun = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export const STOK = 3, runeKaldi = () => STOK - (G.S.efg?.d === gun() ? G.S.efg.n : 0);
export const runeCost = () => round((60 + 20 * G.S.lvl) * [1, 1.6, 2.5, 2.5][STOK - runeKaldi()] / 10) * 10;
export function runeAl() { const S = G.S, c = runeCost(); if (runeKaldi() < 1 || S.gold < c) return false; S.efg = { d: gun(), n: STOK - runeKaldi() + 1 }; S.gold -= c; S.rune++; return true; }
// Eşyanın nadirliği kaç satır taşıyabileceğini belirler; eskiden kalan fazla satırlar korunur
export const enSatir = (it) => max(DG.SATIR[rarOf(it)], min(LINES, it.a?.length || 0));
const deneme = (it) => (it.ed?.[0] === (it.a?.length || 0) ? it.ed[1] : 0);
export const addSans = (it) => DG.efSebat(min(4, it.a?.length || 0), deneme(it));
// Tutan ya da tutmayan her deneme eşyayı ısıtır; soğuyana kadar yenisi yapılamaz (saniye)
export const isi = (it) => max(0, min(3600, ((it.es || 0) - Date.now()) / 1000));
const kat = (it) => 15 + 7 * itemLvl(it) + 0.1 * itemLvl(it) ** 2;
export const addCost = (it) => { const n = min(4, it.a?.length || 0); return { rune: DG.EFTAS[n], dust: DG.EFTOZ[n], gold: round(kat(it) * [1, 1.7, 2.8, 4.5, 7.5][n] / 5) * 5 }; };
export const mixCost = (it, lock) => ({ rune: 2 + lock * 2, gold: round(kat(it) * (0.8 + lock * 0.6) / 5) * 5 });
export const wipeCost = (it) => ({ rune: 0, gold: round(kat(it) / 5) * 5 });
export const elCost = (it) => ({ rune: 8, dust: 2, gold: round(kat(it) * 3 / 5) * 5 }); // silaha element işleme
export const can = (c) => G.S.rune >= c.rune && G.S.gold >= c.gold && G.S.dust >= (c.dust || 0);
const pay = (c) => { G.S.rune -= c.rune; G.S.gold -= c.gold; G.S.dust -= c.dust || 0; };
// Başarısız efsun yalnız taşı ve altını harcar; eşya ve var olan satırlar zarar görmez
export function addLine(it) { const c = addCost(it), n = it.a?.length || 0, s = addSans(it); if (n >= enSatir(it) || isi(it) > 0 || !can(c)) return null; pay(c); if (DG.EFSN[n]) it.es = Date.now() + DG.EFSN[n] * 1000; if (random() > s) { it.ed = [n, deneme(it) + 1]; return false; } delete it.ed; it.a = rollLines(it.id, itemLvl(it), n + 1, it.a || []); return true; }
export function mixLines(it, lock) { const keep = (it.a || []).filter((_, i) => lock.has(i)), c = mixCost(it, keep.length); if (!it.a?.length || keep.length >= it.a.length || !can(c)) return null; pay(c); it.a = rollLines(it.id, itemLvl(it), it.a.length, keep); return true; }
export function setEl(it, k) { const c = elCost(it); if (D.ITEMS[it.id].slot !== 'weapon' || !can(c)) return null; pay(c); it.el = k; return true; }
export function wipeLine(it, i) { const c = wipeCost(it); if (!it.a?.[i] || !can(c)) return null; pay(c); it.a.splice(i, 1); return true; }
