// Bilge Elara'nın araştırmaları: her gün bir yaratık malzemesi ister. Teslim edilen her demet, seçilen dalda kalıcı bir adım kazandırır.
// Kayıt: S.ars { d gün, k malzeme, n adet, ok teslim edildi mi, hiz, can, atk: dal adımları }. Kazanılan adım hiçbir durumda silinmez
import * as D from './data.js';
import { AILE } from './malzeme.js';
import { G, save, restat } from './game.js';
import * as ZN from './zanaat.js';
import * as A from './audio.js';
import * as UI from './ui.js';
const { random, min } = Math;

export const ADIM = 5, PAY = 2; // her dalda beş adım, adım başına %2
// Dal: ad, yazı, simge, renk
export const DAL = { hiz: ['Rüzgâr İzi', 'Yürüme hızı', 'haste', '#8fe0c0'], can: ['Kök Nefesi', 'Can', 'heart', '#ff8a7a'], atk: ['Kristal Damarı', 'Saldırı', 'sword', '#ffc96a'] };
const SOZ = { kurt_post: 'Kurt postunun altında kristal tozu arıyorum. Sürü kimin izini sürüyor, bileceğiz.', domuz_dis: 'Domuzlar toprağı boşuna kazmıyor. Dişlerinde ne kalmış, bakmak isterim.', kabuk: 'Göldeki yengeçlerin kabuğu her yıl kalınlaşıyor. Neden korkuyorlar acaba?', kumas: 'Kızıl kuşakların boyası buralı değil. Kaynağını bulursam yağmacıların efendisini de bulurum.', goblin: 'Goblin tokalarındaki damga eski bir bekçi mührü. Çalıntı mı, yadigâr mı?', spor: 'Bu sporlar uykuyu değil, anıları taşıyor. Dikkatli getir.', kemik: 'Mezarlıkta yatanların çoğu benim tanıdığım adları taşıyor. Kemikleri konuşturacağım.', ipek: 'Örümcek ipeği kristal ışığını saklar. Bir makara dolusu bana bir gece yeter.', cekirdek: 'Golemin yüreği durmuyor. Onu yapan el, kristali de yapmış olabilir.', kok: 'Kökler yerin altında birbirine haber taşıyor. Ben de dinlemek istiyorum.', balcik: 'Bataklığın balçığı dibe çökeni saklar. Eski bir yazıt arıyorum içinde.', tuy: 'Cadının tüyü rüzgârsız havada kıpırdıyor. Hangi rüzgârı duyuyor?', kor: 'Sönmeyen kor, vadinin altındaki kapıdan geliyor. Ölçmem gerek.', golge: 'Gölgenin parçasını ışığa tutunca Nharos\'un sesini duydum. Bir daha duymalıyım.' };
const gun = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const acik = (k) => D.CAMPS.some((c) => AILE[k][2].includes(c[0]) && c[1] <= G.S.lvl + 1);
// Günün isteği. Gün değişince yenisi gelir; teslim edilmemiş malzeme çantada kalır, bir şey yitmez
export function istek() {
  const a = G.S.ars, g = gun(); if (a.d !== g) { const L = Object.keys(AILE).filter((k) => acik(k) && k !== a.k), k = L[random() * L.length | 0] || 'domuz_dis'; Object.assign(a, { d: g, k, n: 10 + (random() * 4 | 0) + min(8, G.S.lvl / 5 | 0), ok: 0 }); }
  return { k: a.k, n: a.n, ok: !!a.ok, var: ZN.sayi(a.k), soz: SOZ[a.k] };
}
export const adim = (d) => G.S.ars[d] || 0, toplam = () => Object.keys(DAL).reduce((s, d) => s + adim(d), 0), bitti = () => toplam() >= ADIM * 3;
export const acikMi = () => (G.S.sdn.length || G.S.q > 1) && G.S.lvl >= 2;
export const hazir = () => { if (!acikMi() || !G.S.ars.d) return false; const q = istek(); return !q.ok && q.var >= q.n; };
export function teslim(d) {
  const S = G.S, q = istek(); if (q.ok || q.var < q.n || (d ? adim(d) >= ADIM : !bitti())) return false; ZN.ekle(q.k, -q.n); S.ars.ok = 1; S.stat.ars = (S.stat.ars || 0) + 1;
  if (d) { S.ars[d] = adim(d) + 1; restat(); UI.banner(DAL[d][0], `${DAL[d][1]} kalıcı olarak +%${adim(d) * PAY}`); } else { const t = `tas_${Object.keys(ZN.RUHLAR)[random() * 8 | 0]}2`; ZN.ekle(t); UI.banner('Elara\'nın armağanı', D.MATS[t].name); }
  A.play('quest'); G.fx.ring(G.P.x, G.P.z, 3, '#9fe0ff', 0.8); UI.sync(); save(); return true;
}
export function nitelik(s, sp) { s.spd += adim('hiz') * PAY; sp.hv += adim('can') * PAY; sp.ap += adim('atk') * PAY; }
