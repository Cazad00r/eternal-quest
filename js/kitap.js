// Beceri kitapları: Kristal Taşlarından ve güçlü yaratıklardan düşer. Okunan her kitap bir yeteneğin ustalığını ilerletir.
// Kayıt: S.ktp { bash: basamak, bashN: tutan okuma, bashF: üst üste tutmayan, bashT: sıradaki okumanın zamanı ... }. Okuma tutmasa da ustalık geri gitmez
import * as D from './data.js';
import * as DG from './denge.js';
import { G, save } from './game.js';
import * as ZN from './zanaat.js';
import * as SF from './sinif.js';
import * as A from './audio.js';
import * as UI from './ui.js';

const { max, min, round, random } = Math, YET = ['bash', 'spin', 'ult'], K = () => (G.S.ktp ??= {}), { KITAP } = DG;
export const son = KITAP.length;
export const basamak = (k) => min(son, K()[k] || 0);
export const adi = (r) => (r < 1 ? 'Çırak' : r <= 10 ? `Usta ${r}` : r <= 20 ? `Büyük Usta ${r - 10}` : 'Kusursuz Usta');
/** Ustalığın yetenek hasarına katkısı (0,1 = %10) */
export const pay = (r) => (r <= 10 ? r * 0.02 : r <= 20 ? 0.2 + (r - 10) * 0.03 : 0.6);
export const bekleme = (k) => (basamak(k) >= son ? 0.85 : 1);
export const kalan = (k) => max(0, ((K()[k + 'T'] || 0) - Date.now()) / 1000);
export function durum(k) {
  const r = basamak(k), q = KITAP[r]; if (!q) return { r, bitti: 1 };
  return { r, n: K()[k + 'N'] || 0, gerek: q.n, kitap: q.kitap, muhur: q.muhur, gold: DG.kese(G.S.lvl, q.kese), sans: min(0.95, q.sans + (K()[k + 'F'] || 0) * 0.15), s: q.s };
}
/** Okumaya engel olan ilk şart, yoksa boş yazı */
export function engel(k) {
  if (G.S.lvl < DG.KITAP_LV) return `${DG.KITAP_LV}. seviyede açılır`; const d = durum(k); if (d.bitti) return 'Bu yetenekte öğrenecek bir şey kalmadı'; if (kalan(k)) return 'Okuduğunu sindirmen gerek';
  if (ZN.sayi('kitap') < d.kitap) return 'Beceri Kitabın yetmiyor'; if (ZN.sayi('muhur') < d.muhur) return 'Efendi Mührün yetmiyor'; return G.S.gold < d.gold ? 'Altının yetmiyor' : '';
}
export function oku(k) {
  if (engel(k)) return null; const o = K(), d = durum(k), ok = random() < d.sans; ZN.ekle('kitap', -d.kitap); if (d.muhur) ZN.ekle('muhur', -d.muhur); G.S.gold -= d.gold; o[k + 'T'] = Date.now() + d.s * 1000; G.S.stat.ktp = (G.S.stat.ktp || 0) + 1;
  if (!ok) { o[k + 'F'] = (o[k + 'F'] || 0) + 1; A.play('no'); UI.toast(`Bu kez aklında kalmadı. Bir sonraki okumada şansın %${round(durum(k).sans * 100)}`, 3600); }
  else { o[k + 'F'] = 0; o[k + 'N'] = d.n + 1; A.play('page'); if (o[k + 'N'] >= d.gerek) { o[k] = d.r + 1; o[k + 'N'] = 0; UI.banner(SF.yetenekler()[k].name, `${adi(d.r + 1)}: hasarı +%${round(pay(d.r + 1) * 100)}`); A.play('rare'); G.fx.ring(G.P.x, G.P.z, 4, '#ffe08a', 0.9); } else UI.toast(`Anladın. ${adi(d.r + 1)} için ${d.gerek - d.n - 1} okuma daha`, 3200); }
  UI.sync(); save(); return ok;
}
export const okunur = () => YET.some((k) => G.S.lvl >= SF.yetenekler()[k].lvl && !engel(k));
/** Vuruşun ait olduğu yeteneğin çarpanı. Yerde kalan etkiler (yağmur, alev, buz) yetenekten sonra da sayılır */
export function vurus(a) { const P = G.P, k = YET.includes(P.state) ? P.state : a.noen && P.syt && G.time - P.syt[1] < 6 ? P.syt[0] : null; return k ? (1 + pay(basamak(k))) * DG.BEK.guc : 1; }
/** Güçlü yaratıktan kitap düşmesi */
export function duser(e) { if (e.minion || e.lvl < DG.KITAP_LV - 5) return; const p = e.k === 'stone' ? 0.35 : e.th ? 0.18 : e.c.boss ? 0.5 : e.c.elite ? 0.1 : 0; if (random() >= p) return; ZN.ekle('kitap'); G.fx.text(e.x, 3.2, e.z, '+1 Beceri Kitabı', '#ffe08a', 18); A.play('page'); if (!G.S.stat.kitap) UI.toast('İlk Beceri Kitabın. Karakter, Yetenekler sekmesinde okuyabilirsin', 4600); G.S.stat.kitap = (G.S.stat.kitap || 0) + 1; }
