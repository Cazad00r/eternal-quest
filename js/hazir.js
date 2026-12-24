// Hazırlık: oyuncunun zırhı, silahı, rünleri ve becerileri karşısındaki yaratığın seviyesine yetiyor mu?
// Yetmeyen her kol alınan hasarı büyütür. Tam hazır oyuncu fazladan hasar almaz, beşinci seviyeye kadar kural işlemez.
import * as D from './data.js';
import * as DG from './denge.js';
import { G, itemOf } from './game.js';
import { itemLvl, rarOf } from './esya.js';

const { min, max, round } = Math, ZIRH = ['shield', 'head', 'chest', 'glove', 'boots', 'ring', 'neck'];
/** L. seviyedeki bir yaratığa karşı beklenen donanım: nadirlik, artı, rün ve ruh taşı sayısı, beceri puanı */
export const beklenen = (l) => DG.HAZIR.basamak.find((q) => l < q[0]) || DG.HAZIR.basamak.at(-1);
function parca(it, l) {
  if (!it) return 0; const [, r, up] = beklenen(l);
  return 0.5 * min(1, itemLvl(it) / max(1, l - DG.HAZIR.pay)) + 0.25 * min(1, (rarOf(it) + 1) / (r + 1)) + 0.25 * min(1, (it.up + 1) / (up + 1));
}
const cep = new Map(); let cepS = null;
/** Donanım ya da beceri değişince hesap baştan yapılır */
export const tazele = () => { cep.clear(); };
/** Dört kolun yeterliği, her biri 0 ile 1 arası; tum: ağırlıklı toplam */
export function kollar(l) {
  const S = G.S; if (cepS !== S) { cep.clear(); cepS = S; } const c = cep.get(l); if (c) return c;
  const [, , , run, bec] = beklenen(l), E = (k) => (S.eq[k] == null ? null : itemOf(S.eq[k])); let rn = 0;
  for (const k in S.eq) { const it = itemOf(S.eq[k]); if (it) rn += (it.a?.length || 0) + (it.s || []).filter(Boolean).length * 1.5; }
  const t = S.tree, pu = t.off + t.def + t.mas + Object.values(S.yrs || {}).reduce((a, n) => a + n * 2, 0) + ['bash', 'spin', 'ult'].reduce((a, k) => a + min(10, S.ktp?.[k] || 0), 0);
  const q = { zirh: ZIRH.reduce((a, k) => a + parca(E(k), l), 0) / ZIRH.length, silah: parca(E('weapon'), l), run: run ? min(1, rn / run) : 1, beceri: bec ? min(1, pu / bec) : 1 };
  q.tum = 0; for (const k in DG.HAZIR.agirlik) q.tum += q[k] * DG.HAZIR.agirlik[k]; cep.set(l, q); return q;
}
export const oran = (l) => kollar(l).tum;
/** Bu yaratıktan alınan hasarın katı: 1 tam hazır, üst sınır yaratığın gücüne göre değişir */
export function hasarK(e) {
  if (!e?.lvl || !G.S) return 1; const l = e.lvl, a = 1 - oran(l), H = DG.HAZIR; if (a < H.esik || l < 5) return 1;
  return 1 + (a - H.esik) / (1 - H.esik) * (e.c?.boss ? H.boss : e.c?.elite || e.az ? H.seckin : H.sira) * min(1, (l - 4) / 6);
}
export const KOL = { zirh: ['shield', 'Zırh'], silah: ['sword', 'Silah'], run: ['rune', 'Efsun ve ruh taşı'], beceri: ['spark', 'Beceriler'] };
/** Eksik kol için yapılacak iş */
export function ogut(k, l) {
  const [, r, up, run, bec] = beklenen(l), lv = max(1, l - DG.HAZIR.pay);
  if (k === 'zirh' || k === 'silah') return `${lv}. seviye ve üstü, en az ${D.RARITY[r].name}, +${up} ${k === 'zirh' ? 'zırh, yüzük ve kolye' : 'silah'}`;
  return k === 'run' ? `Giydiklerinde toplam ${run} efsun satırı (takılı ruh taşı bir buçuk sayılır)` : `Toplam ${bec} beceri puanı: Gelişim, yetenek dalları ve okunan ustalık`;
}
export const enZayif = (l) => { const q = kollar(l); return Object.keys(KOL).sort((a, b) => (1 - q[b]) * DG.HAZIR.agirlik[b] - (1 - q[a]) * DG.HAZIR.agirlik[a])[0]; };
export const yuzde = (l) => round(oran(l) * 100);

// ---------- Kararlılık: ilk kez yenmeye çalıştığın bir boss seni her devirişinde sen de onu tanırsın ----------
// Kayıt: S.krr { boss: yenilgi sayısı }. Yarıkta ve avda işlemez, boss yenilince silinir.
const say = (e) => (e?.c?.big && !e.run && !e.avB && !G.S.kc[e.k] ? min(DG.KARAR.en, G.S.krr?.[e.k] || 0) : 0);
export const kararV = (e) => 1 + say(e) * DG.KARAR.vur;
export const kararA = (e) => 1 - say(e) * DG.KARAR.al;
/** Oyuncu düştüğünde yanındaki boss için sayaç artar; ekrana yazılacak cümle döner */
export function dustu() {
  const e = G.enemies.find((q) => q.c.big && q.c.elite !== false && q.st !== 'dead' && q.st !== 'idle' && !q.run && !q.avB && !G.S.kc[q.k] && Math.hypot(q.x - G.P.x, q.z - G.P.z) < 22); if (!e) return '';
  const K = (G.S.krr ??= {}); K[e.k] = min(DG.KARAR.en, (K[e.k] || 0) + 1); const n = K[e.k];
  return `Kararlılık ${n}/${DG.KARAR.en}: ${e.c.name} karşısında artık %${round(n * DG.KARAR.vur * 100)} sert vuruyor, %${round(n * DG.KARAR.al * 100)} az hasar alıyorsun.`;
}
