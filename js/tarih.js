// Silahın geçmişi: elindeki silah kaç av gördüğünü, hangi bossları devirdiğini, kaç canı kurtardığını hatırlar.
// Kabzasına çentikler atılır, beş yüz avdan sonra adını kazanır. Geçmiş eşyanın h alanında durur ve onunla birlikte kaydedilir.
import * as A from './audio.js';
import * as D from './data.js';
import * as UI from './ui.js';
import { AILE } from './kart.js';
import { isBig } from './defter.js';
import { G, itemOf, restat, save } from './game.js';

const { min, round } = Math;
export const CENTIK = [50, 150, 350, 750, 1500], AD_AV = 500;
export const centik = (it) => CENTIK.filter((n) => (it?.h?.n || 0) >= n).length;
// Avladığı yaratığa göre kazanılan adlar
const ADLAR = {
  kurt: ['Kurtkesen', 'Son Uluma', 'Ay Kıran'], yarasa: ['Gece Tırpanı', 'Kanat Biçen', 'Sessiz Kanat'], golem: ['Taş Yaran', 'Dağ Sarsan', 'Kaya Dişi'], yengec: ['Kabuk Kıran', 'Kıyı Bekçisi', 'Gelgit Dişi'],
  goblin: ['Yeşil Kan', 'Çete Bozan', 'Goblin Yası'], haydut: ['Yol Temizleyen', 'Son Yağma', 'Kervan Kalkanı'], olu: ['Mezar Susturan', 'Son Uyku', 'Kemik Duası'], orumcek: ['Ağ Biçen', 'Sekiz Göz Yası', 'İpek Celladı'],
  ates: ['Kül Bırakan', 'Kor Söndüren', 'Son Ateş'], buz: ['Buz Çatlatan', 'Kış Bitiren', 'Ayaz Dişi'], ruh: ['Fırtına Dindiren', 'Ruh Terazisi', 'Boş Rüzgâr'], batak: ['Bataklık Kurutan', 'Zehir Bilmez', 'Çamur Andı'],
  golge: ['Gölge Kesen', 'Şafak Sözü', 'Karanlık Yaran'], doga: ['Orman Andı', 'Yaban Terbiyecisi', 'Diken Biçen'], cadi: ['Büyü Bozan', 'Kara Kitap Yakan', 'Fısıltı Kesen'],
  karga: ['Gaga Kıran', 'Tüy Fırtınası', 'Ganimet Bekçisi'], saz: ['Saz Biçen', 'Kızıl Göz Yumduran', 'Pusu Bozan'], tuz: ['Tuz Çatlatan', 'Bakış Tutan', 'Deniz Andı'],
};
const H = (it) => (it.h ??= { n: 0, k: {}, b: {}, c: 0, s: 0, l: G.S.lvl });
const eld = () => itemOf(G.S.eq.weapon);
const enCok = (h) => Object.entries(h.k).sort((a, b) => b[1] - a[1])[0];
function adBul(it) { const h = it.h, top = {}; for (const f in AILE) top[f] = AILE[f].reduce((a, k) => a + (h.k[k] || 0), 0); const f = Object.keys(top).sort((a, b) => top[b] - top[a])[0], L = ADLAR[f], alinmis = G.S.inv.map((i) => i.h?.ad), S3 = L.map((_, i) => L[(it.u + i) % L.length]); return S3.find((a) => !alinmis.includes(a)) || S3[0]; }

// Her av: elindeki silahın hanesine yazılır
export function yendi(e) {
  if (e.minion || e.k === 'dummy') return; const it = eld(); if (!it) return; const h = H(it), P = G.P; h.n++; h.k[e.k] = (h.k[e.k] || 0) + 1; h.i ??= e.k; if (isBig(e.k)) h.b[e.k] = (h.b[e.k] || 0) + 1; if (P.hp < P.max * 0.15) h.s++;
  if (CENTIK.includes(h.n)) { const n = centik(it); restat(); UI.toast(`${D.ITEMS[it.id].name} ${h.n}. avını gördü. Kabzasına ${n}. çentik atıldı: saldırı +%${n}`, 4600); A.play('smith'); UI.sync(); }
  if (h.n >= AD_AV && !h.ad) { h.ad = adBul(it); G.fx?.ring(P.x, P.z, 5, '#ffd76a', 0.9); G.fx?.spark(P.x, 1.2, P.z, '#ffe08a', 34, 2.6, 0.16, 3, 0.9, 2); A.play('rare'); UI.banner(h.ad, `${D.ITEMS[it.id].name} beş yüz avdan sonra adını kazandı`); save(); }
}
// Kafesten çıkan köylü, yolda kurtarılan yolcu
export const kurtardi = (n = 1) => { const it = eld(); if (it) H(it).c += n; };
export const nitelik = (eq, s, sp) => { const n = centik(itemOf(eq.weapon)); if (n) sp.ap += n; };

// ---------- Hikâye ----------
const nf = (v) => (v || 0).toLocaleString('tr'), ad = (k) => D.ENEMIES[k]?.name || 'bir yaratık';
export function hikaye(it) {
  const h = it.h; if (!h?.n) return ['Bu silahın henüz hikâyesi yok. Onunla avlandıkça hatırlamaya başlar.'];
  const L = [`İlk avı: ${ad(h.i)}. O gün ${h.l}. seviyedeydin.`], t = enCok(h), b = Object.entries(h.b).sort((a, c) => c[1] - a[1]); L.push(`${nf(h.n)} av gördü${t ? `, en çok ${ad(t[0])} (${nf(t[1])})` : ''}.`);
  if (b.length) L.push(`Önünde düşenler: ${b.slice(0, 5).map(([k, n]) => ad(k) + (n > 1 ? ` (${n} kez)` : '')).join(', ')}${b.length > 5 ? ` ve ${b.length - 5} büyük yaratık daha` : ''}.`);
  if (h.c) L.push(`Elindeyken ${h.c} can kurtardın.`); if (h.s) L.push(h.s > 1 ? `Canın tükenmek üzereyken ${h.s} kez son vuruşu o yaptı.` : 'Canın tükenmek üzereyken bir kez son vuruşu o yaptı.'); return L;
}
export const degerli = (it) => (it?.h?.n || 0) >= CENTIK[0];
/** Steele hikâyesini dinlediği silaha daha çok verir */
export const bedel = (it) => (degerli(it) ? round(min(1500, it.h.n) * (0.35 + G.S.lvl * 0.035)) : 0);
// Geçmişin başka silaha devri: Borin kabzayı yeni silaha geçirir
export const devirAltin = () => 200 + G.S.lvl * 40;
export const devirOlur = (it) => { const e = eld(); return !!e && e !== it && D.ITEMS[it.id].slot === 'weapon' && (it.h?.n || 0) >= 10; };
export function devret(it) {
  const e = eld(), S = G.S, c = devirAltin(); if (!devirOlur(it) || S.gold < c) return false; S.gold -= c; const a = it.h, b = H(e); if (!b.n || b.l > a.l) { b.l = a.l; b.i = a.i; } b.n += a.n; b.c += a.c; b.s += a.s; for (const f of ['k', 'b']) for (const k in a[f]) b[f][k] = (b[f][k] || 0) + a[f][k];
  if (a.ad) b.ad = a.ad; delete it.h; restat(); A.play('smith'); UI.toast(`Kabza ${D.ITEMS[e.id].name} üstüne geçti. Hikâye onunla sürüyor.`, 4200); UI.sync(); save(); return true;
}
export function gorunum(it) {
  const h = it.h, n = h?.n || 0, c = centik(it), s = CENTIK[c], on = eld() === it;
  return `<div class="trh"><h4>SİLAHIN HİKÂYESİ</h4>${hikaye(it).map((q) => `<p>${q}</p>`).join('')}<div class="cnt" aria-label="${c} çentik">${CENTIK.map((v, i) => `<i class="${i < c ? 'on' : ''}"><b></b>${nf(v)}</i>`).join('')}</div><p class="mute kucuk">${s ? `Sonraki çentik ${nf(s - n)} av sonra. ` : ''}Her çentik saldırıyı %1 artırır.${h?.ad ? '' : ` ${AD_AV} avdan sonra silahın bir ad kazanır.`}</p>${devirOlur(it) ? `<button data-do="devret" ${G.S.gold < devirAltin() ? 'disabled' : ''}>Hikâyesini takılı silaha geçir: ${nf(devirAltin())} altın</button>` : ''}</div>`;
}
