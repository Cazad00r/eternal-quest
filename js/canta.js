// Çantada toplu işlem: seçme, hazır seçimler, kazanç özeti ve geri alma. Görünümü panel.js yerleştirir.
import * as D from './data.js';
import { G, settings, better, itemOf } from './game.js';
import { itemLvl, rarOf, score, scrapV, sellV } from './esya.js';
import { uygun } from './sinif.js';
import { bosalt } from './zanaat.js';

export const SEC = new Set(); // seçilen eşyaların kimlikleri
let geri = null; // son işlemin geri alınabilmesi için saklanan hali
const takili = (it) => Object.values(G.S.eq).includes(it.u);
export const olur = (it) => !it.lock && !it.dv && !takili(it);
// Seviyen yetmediği için bekleyen ama taktığından güçlü olan eşya işe yarar sayılır
const ilerde = (it) => itemLvl(it) > G.S.lvl && uygun(it.id) && score(it) > score(itemOf(G.S.eq[D.ITEMS[it.id].slot]));
export const degerli = (it) => rarOf(it) > 2 || better(it) || ilerde(it) || !!D.SETOF[it.id] || it.id.startsWith('z_') || !!it.s?.some(Boolean) || (it.h?.n || 0) >= 50;
export const bosuna = () => G.S.inv.filter((i) => olur(i) && !degerli(i));
const secili = () => G.S.inv.filter((i) => SEC.has(i.u) && olur(i));
export const kazanc = (L) => L.reduce((o, i) => { const p = scrapV(i); o.gold += sellV(i); o.iron += p.iron; o.dust += p.dust; return o; }, { gold: 0, iron: 0, dust: 0 });
export const parcaYazi = (p) => `${p.iron} demir${p.dust ? `, ${p.dust} toz` : ''}`;
export function dokun(u) { const it = itemOf(u); if (!it || !olur(it)) return it ? (it.dv ? 'Bu eşya örste, işi bitince seçebilirsin.' : it.lock ? 'Kilitli eşya seçilmez. Önce kilidini aç.' : 'Takılı eşya seçilmez.') : ''; SEC.has(u) ? SEC.delete(u) : SEC.add(u); return ''; }
const grup = (k) => (k === 'bos' ? bosuna() : G.S.inv.filter((i) => olur(i) && rarOf(i) === +k));
// Hazır seçim düğmesi: grubun tamamı seçiliyse bırakır, değilse ekler
export function hazir(k) { if (k === 'yok') return SEC.clear(); const L = grup(k), all = L.every((i) => SEC.has(i.u)); for (const i of L) all ? SEC.delete(i.u) : SEC.add(i.u); }
export const bitir = () => { SEC.clear(); geri = null; };
export function uygula(k) {
  const S = G.S, L = secili(); if (!L.length) return '';
  if (k === 'kilit') { for (const i of L) i.lock = true; SEC.clear(); geri = null; return `${L.length} eşya kilitlendi`; }
  const p = kazanc(L), sat = k === 'sat'; L.forEach(bosalt); geri = { L, sat, p }; const u = new Set(L.map((i) => i.u)); S.inv = S.inv.filter((i) => !u.has(i.u)); SEC.clear();
  if (sat) S.gold += p.gold; else { S.iron += p.iron; S.dust += p.dust; } return sat ? `${L.length} eşya satıldı, ${p.gold.toLocaleString('tr')} altın kazandın` : `${L.length} eşya parçalandı, ${parcaYazi(p)} kazandın`;
}
export function geriAl() {
  const S = G.S, q = geri; if (!q) return ''; if (q.sat ? S.gold < q.p.gold : S.iron < q.p.iron || S.dust < q.p.dust) return 'Kazandığını harcadın, geri alınamıyor';
  if (q.sat) S.gold -= q.p.gold; else { S.iron -= q.p.iron; S.dust -= q.p.dust; } S.inv.push(...q.L); geri = null; return `${q.L.length} eşya geri geldi`;
}
// Sol taraf: seçim düğmeleri üstte, seçimin karşılığı ve işlemler hep görünen alt bölümde. sor: onay beklenen işlem
export function gorunum(sor, sekme) {
  const S = G.S, L = secili(), n = L.length, p = kazanc(L), D3 = L.filter(degerli).length, nf = (v) => v.toLocaleString('tr');
  const dg = (k, ad, c, G1) => (G1.length ? `<button data-hz="${k}" class="${G1.every((i) => SEC.has(i.u)) ? 'on' : ''}"${c ? ` style="--c:${c}"` : ''}>${ad} <b>${G1.length}</b></button>` : '');
  const ust = `<header class="tbas"><h3>Toplu işlem</h3><p>Eşyalara dokunarak seç ya da hazır bir seçime bas.</p></header>`;
  const orta = `<div class="orta" data-sc="det"><div class="hzr">${dg('bos', 'İşine yaramayanlar', '#8fe0a0', bosuna())}${D.RARITY.map((r, i) => dg(i, r.name, r.color, grup(i))).join('')}${n ? '<button data-hz="yok">Seçimi bırak</button>' : ''}</div>
    <p class="mute kucuk">Takılı ve kilitli eşyalara dokunulmaz.</p>
    <h4>YERDEN ALIRKEN KENDİLİĞİNDEN PARÇALA</h4><nav class="seg ay">${sekme([[0, 'Kapalı'], [1, 'Normal'], [2, 'Nadir ve altı']], settings.ayik || 0, 'ay')}</nav></div>`;
  const soru = `<p class="ozet"><b>${n} eşya ${sor === 'sat' ? 'satılacak' : 'parçalanacak'}.</b> ${D3 ? `${D3} tanesi değerli: çok nadir, takım parçası ya da taktığından güçlü.` : ''}</p><div class="dug iki"><button data-tp="no">Vazgeç</button><button class="go bad" data-tp="${sor}!">${sor === 'sat' ? `Sat: +${nf(p.gold)} altın` : `Parçala: +${parcaYazi(p)}`}</button></div>`;
  const alt = `<p class="ozet">${n ? `<b>${n} eşya seçildi.</b> Ne yapalım?` : geri ? `<span>${geri.L.length} eşya ${geri.sat ? 'satıldı' : 'parçalandı'}.</span><button data-tp="geri">Geri al</button>` : 'Henüz eşya seçmedin.'}</p>
    <div class="dug uc"><button class="${n ? 'go' : ''}" data-tp="sat" ${n ? '' : 'disabled'}><b>Sat</b><small>${n ? `+${nf(p.gold)} altın` : 'altın verir'}</small></button><button data-tp="par" ${n ? '' : 'disabled'}><b>Parçala</b><small>${n ? `+${parcaYazi(p)}` : 'demir verir'}</small></button><button data-tp="kilit" ${n ? '' : 'disabled'}><b>Kilitle</b><small>satılmaz olur</small></button></div>`;
  return `${ust}${orta}<footer class="alt">${sor ? soru : alt}</footer>`;
}
