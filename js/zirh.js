// Hangi eşya karakterin üstünde nasıl görünür: zırh takımının hangi parçaları takılır, her parça hangi malzeme ve renkle çizilir.
// Parça adları araclar/karakter betiklerinden gelir. Sıradan zırhta birkaç parça vardır, nadirlik yükseldikçe omuzluk, etek plakası, işleme ve taşlar eklenir.
import * as T from '../vendor/three.module.min.js';
import { KAT } from './kumas.js';
import { ITEMS } from './data.js';
import { TAKIM } from './takim.js';
const S = (s) => new Set(s.split(' '));
export const SINIF = { savasci: 'w', genc: 'w', kale: 'w', usta: 'w', bozkir: 'w', izci: 'a', bozkirok: 'a', keskin: 'a', kristal: 'm', run: 'm', kor: 'm' };
// Karakterlerin kendi kumaş ve deri renkleri: zırh kendi rengini getirmedikçe bunlar görünür
const TEMA = {
  savasci: ['#2f4f86', '#6d4a32'], bozkir: ['#8e3a2c', '#74503a'], genc: ['#4c6b3a', '#7a5638'], kale: ['#5a2c30', '#51382a'], usta: ['#6b5230', '#4b3a30'],
  izci: ['#3f5a34', '#7a5a3a'], bozkirok: ['#7e2f28', '#6e4c32'], keskin: ['#3c4654', '#4a3a34'], kristal: ['#39457f', '#4a3a5a'], run: ['#2f5552', '#54422f'], kor: ['#7a2420', '#3a2622'],
};
// Gövde takımları, eklenme sırasıyla. n: kaçıncı basamağa kadar takılır
const GOVDE = {
  w: ['onkol tayt ic ickol zkol zbel yaka kemer toka dil uc ucp kese kesek kesed', 'gogus sirt onluk arkalik', 'omuz0 omuz1 dikis atki', 'gorget omuz2 omuz3 dirsek dirsek0 dirsek1 etek0 etek1', 'omuz4 omuz5 siper etek2 etek3 isle prm', 'tas tuy'],
  a: ['onkol tayt ic kolust yaka tetek kemer1 toka dil kese kesed kesek', 'korse sirt kayis kp', 'ust balina kemer2 atki', 'domuz kese2 kese2d kese2k bag', 'damar filiz', 'yaprak'],
  m: ['onkol govde kolust etek can canic kusak yaka boyun sirt', 'kemer toka tokah', 'kanat dugme zincir kese kesek kesed serit2 dikic iksir tipa', 'kolye panel omuz fil inci dikyaka', 'isle ptas ask kitap kose ktas sirtk', 'otas yuva diken can2'],
};
const BOT = { w: ['cizme taban bot', 'bkayis', 'kaval diz diz0', 'baldir ayak0 ayak1 ayak2 ayak3 burun diz1', 'tas0 tas1 tas2'], a: ['cizme taban bot bilekk', 'bkayis btoka', 'kaval manset', 'dizlik', ''], m: ['cizme taban bot bilekk', '', '', '', ''] };
const EL = { w: ['eldivenL eldivenR', 'kolcakd', 'kolcak manset', 'el0 el1 el2 el3', ''], a: ['eldivenL eldivenR', 'bilek bilekic', 'bplaka', '', ''], m: ['eldivenL eldivenR', 'bilek', 'halka', '', ''] };
const sahip = (L) => { const o = {}; L.forEach((s, i) => { for (const t of s.split(' ')) if (t) o[t] = i; }); return o; }, GV = {}, BT = {}, EV = {}; for (const c in GOVDE) { GV[c] = sahip(GOVDE[c]); BT[c] = sahip(BOT[c]); EV[c] = sahip(EL[c]); }
// Bir eşyanın renkleri. n basamak, m metal, mk metalin dokusu, g süs metali, k kumaş, d açık deri, d2 koyu deri, z zincir, t taş ışığı, a iç giysi, o: gövde metali yerine deri ya da post, ek/yok: eklenen ve çıkarılan parçalar
const CL = 'celik', EC = 'eskicelik', PR = 'pirinc';
const P = {
  // Gövde
  deri_zirh: { n: 1, o: ['deri', '#8a5a38'], g: '#8d7a5c', ek: 'dikis' }, zincir_zirh: { n: 1, m: '#8d9298', mk: EC, g: '#7d6a50', iz: 1 },
  avci_zirhi: { n: 2, o: ['deri', '#5f7040'], g: '#9a7a42', k: '#46602f', d: '#8a6238', d2: '#4a3524', a: '#5b5a3c' }, demir_zirh: { n: 3, m: '#a7b3c4', g: '#b9803c', k: '#2a5596', yok: 'omuz3 etek1' },
  z_kurt: { n: 3, o: ['yun', '#8b8378'], m: '#7f868e', mk: EC, g: '#8a7352', k: '#4d4a48', d: '#6a4c34', yok: 'gorget dirsek dirsek0 dirsek1 zbel' }, sovalye_zirhi: { n: 4, m: '#c3cddd', g: '#d8a94c', k: '#5a3f9e', t: '#9a5cff', ek: 'tas' },
  kor_zirhi: { n: 5, m: '#75585a', mk: EC, g: '#d97a2a', k: '#8a1f16', d: '#5e3a2c', d2: '#412a22', z: '#7a6c6c', t: '#ff7a1a', a: '#4d2f2a' }, kristal_zirh: { n: 5, m: '#dfeae2', g: '#dcb14e', k: '#1f6a58', d: '#3c5a4a', d2: '#23463c', t: '#4dffa8', a: '#1f4a40' },
  z_golge: { n: 5, m: '#6a6286', mk: EC, g: '#a08fd0', k: '#3b2e5c', d: '#4a3d5c', d2: '#33293f', z: '#6c6680', t: '#8d5cff', a: '#352b48' },
  // Çizme
  yol_botu: { n: 0, d2: '#7a5234', d: '#5a3a24' }, demir_cizme: { n: 1, d2: '#55432f', d: '#7a5c3c', m: '#8d9298', mk: EC, ek: 'kaval', g: '#7d6a50' }, avci_botu: { n: 1, d2: '#5b5130', d: '#8a6a3a', g: '#9a7a42' }, iz_botu: { n: 2, d2: '#2c5a70', d: '#3f7f96', o: ['deri', '#3a7088'], g: '#c2ccd6', t: '#7fd0ff' },
  sovalye_botu: { n: 3, m: '#c3cddd', g: '#d8a94c', d2: '#45413f', d: '#5f564c' }, z_balcik: { n: 3, m: '#6f7a52', mk: EC, g: '#8c8a50', d2: '#3a4228', d: '#5a6238', o: ['koyuderi', '#5c6a3e'] }, ejder_botu: { n: 4, m: '#7d5a44', mk: EC, g: '#dba548', d2: '#4a2f1e', t: '#ff8a3a' },
  // Eldiven
  sargi_eldiven: { n: 0, el: ['yun', '#c4b08a'] }, avci_eldiven: { n: 1, el: ['koyuderi', '#6d5a32'], d: '#87683a', g: '#9a7a42' }, demir_eldiven: { n: 2, el: ['koyuderi', '#4a3626'], d: '#6d4a32', m: '#a7b3c4', g: '#b9803c' }, sovalye_eldiven: { n: 3, el: ['koyuderi', '#33384e'], m: '#c3cddd', g: '#d8a94c' },
  z_ipek: { n: 3, el: ['kumas', '#8f7aa8'], m: '#8d86a0', mk: EC, g: '#cfc4e4', d: '#5c4a70' }, kristal_eldiven: { n: 3, el: ['koyuderi', '#24594a'], m: '#dfeae2', g: '#dcb14e', d: '#3c5a4a', t: '#4dffa8' }, kor_eldiven: { n: 3, el: ['koyuderi', '#4a2f28'], m: '#75585a', mk: EC, g: '#d97a2a', d: '#5e3a2c', t: '#ff7a1a' },
  // Baş: b biçim (w miğfer, a kukuleta, m taç), yok: takılmayan süsler
  deri_baslik: { b: 'w', o: ['deri', '#8a5a38'], g: '#6d4a30', yok: 'ibik kanat gobek kasktas alin' }, zincir_baslik: { b: 'w', m: '#8d9298', mk: EC, g: '#7d6a50', yok: 'ibik kanat gobek kasktas alin' }, demir_migfer: { b: 'w', m: '#a7b3c4', g: '#b9803c', yok: 'kanat kasktas ibik' },
  goblin_migferi: { b: 'w', m: '#6f7d5a', mk: EC, g: '#9c6a34', yok: 'kanat kasktas' }, z_goblin: { b: 'a', k: '#5d6b34', g: '#a5803c' }, kemik_tac: { b: 'w', m: '#c9d3e2', g: '#d8a94c', t: '#9a5cff' }, z_kok: { b: 'm', gk: ['yun', '#6b4d2c'], t: '#8fe05a' }, ejder_migferi: { b: 'w', m: '#dca43e', mk: PR, g: '#ffd97c', t: '#ff4a2a' },
};
// Dokuz büyük takım: aynı renkler gövde, çizme, eldiven ve başta
const TK = {
  keh: { m: '#b98f52', g: '#f2b23e', k: '#8a4a14', d: '#7a4a26', d2: '#4a2c18', a: '#5a3a20', z: '#8a7354' }, mor: { m: '#5e5676', mk: EC, g: '#b9a2d8', k: '#43256e', d: '#3f2f55', d2: '#2a2038', a: '#2c2040' }, tur: { m: '#6f9ea6', g: '#e2dcc4', k: '#154a55', d: '#3a5c5e', d2: '#1f3c42', z: '#7fa6aa', a: '#1c3a42' },
  sus: { m: '#cfd6e6', g: '#9aa4ba', k: '#6d7488', d: '#6a6d7a', d2: '#3c3f4c', a: '#4a4d5a' }, yed: { m: '#efe6d0', g: '#f0bd4a', k: '#efe3c4', d: '#8a6a3c', d2: '#5c4526', a: '#6a5a3c' }, saz: { m: '#a5543c', mk: EC, g: '#d99a5c', k: '#7c2a1e', d: '#8f5a34', d2: '#54301e', a: '#4a2a1e' },
  tuz: { m: '#e9efef', g: '#8fb6c0', k: '#3f6474', d: '#5f7278', d2: '#364a52', a: '#3a4c54' }, cam: { m: '#a9dbe6', g: '#f2fbff', k: '#4a86a0', d: '#54808c', d2: '#2c505c', a: '#2f5461', z: '#a4cdd6' }, sek: { m: '#67617a', mk: EC, g: '#ef9a42', k: '#43345c', d: '#6b4c38', d2: '#45322e', z: '#77707f', a: '#3d3348' },
};
for (const o in TK) { const q = { ...TK[o], t: TAKIM[o].c }, r = TAKIM[o].r; P[o + '_zirh'] = { ...q, n: r === 3 ? 4 : 5, ek: 'tas' }; P[o + '_bot'] = { ...q, n: r === 3 ? 3 : 4 }; P[o + '_eldiven'] = { ...q, n: 3, el: ['koyuderi', q.d2] }; P[o + '_tac'] = { ...q, b: '' }; }
for (const k in P) for (const a of ['ek', 'yok']) if (P[k][a]) P[k][a] = S(P[k][a]);
const YOK = { n: 0 }, bilinmez = (id) => { const r = ITEMS[id]?.r ?? 0; return { n: r + 1, m: ['#8d9298', '#8d9298', '#a7b3c4', '#c3cddd', '#efe6d0'][r], g: '#c9983f', b: '', el: ['koyuderi', '#4a3626'], t: '#5ab4ff' }; }, bul = (id) => (id ? P[id] || bilinmez(id) : null);
export const parca = bul;
const C = new T.Color(), C2 = new T.Color(), byte = {}, renk = (h) => (byte[h] ??= (C.set(h), [C.r, C.g, C.b].map((v) => Math.round(255 * Math.pow(Math.max(0, v), 1 / 2.2))))), kir = (h, k) => '#' + C.set(h).multiplyScalar(k).getHexString();
// Köşe verisi: renk, metal; doku katmanı, pürüz, aşınma
const mal = (kat, h, met, ro, as = 1) => [...renk(h), met ? 200 : 0, KAT[kat], Math.min(255, ro * 127), as], isik = (h) => [...renk(h), 255, 0, 20, 0];
const boyaci = (q, tema, ten) => {
  const o = { m: q.m || '#a7b3c4', g: q.g || '#b08a48', k: q.k || tema[0], d: q.d || tema[1], d2: q.d2 || kir(q.d || tema[1], 0.5), z: q.z || (q.m ? '#' + C.set(q.m).lerp(C2.set('#8a919b'), 0.45).multiplyScalar(0.8).getHexString() : '#8a919b'), a: q.a || kir(tema[1], 0.75), t: q.t || '#3f8cff' }, mk = q.mk || CL, B = {
    celik: q.o ? mal(q.o[0], q.o[1], 0, q.o[0] === 'yun' ? 1.4 : 1.1) : mal(mk, o.m, 1, mk === EC ? 0.8 : 0.84), pirinc: q.gk ? mal(q.gk[0], q.gk[1], 0, 1.3) : mal(PR, o.g, 1, 0.9), kumas: mal('kumas', o.k, 0, 1.7), kapitone: mal('kapitone', o.a, 0, 1.5), deri: mal('deri', o.d, 0, 1.12), koyuderi: mal('koyuderi', o.d2, 0, 1.05), zincir: mal('zincir', o.z, 1, 1.1), kristal: isik(o.t), ten: mal('ten', ten, 0, 1.05, 0),
  }; B.eskicelik = B.parlakcelik = B.karacelik = B.celik; B.altin = B.bronz = B.pirinc; return B;
};
const ETEK = S('etek panel onluk arkalik tetek'); // geniş kumaşlar tek tonda kalır. Göğüslük ve kolluk burada olmaz: kendi gölgesi silinir, gök mavisine boyanır
const KOYU = { yaka: 0.62, kusak: 0.6, panel: 0.6, dikic: 0.6, bilek: 0.6, tetek: 0.85, ic: 0.8 }, bel = S('kemer toka dil uc ucp kese kesek kesed kemer1 kemer2 kese2 kese2d kese2k kayis kp bag ask kitap kose ktas sirtk iksir tipa tokah');
// Kumaş boyası (salon): seçilen renk kumaşların ve pelerinin rengi olur
export function secim(D, eq, boya, look) {
  const c = SINIF[look], tema = [...TEMA[look]]; if (boya?.w) tema[0] = '#' + new T.Color(boya.x, boya.y, boya.z).getHexString(); const ten = '#' + C.setRGB(...D.h.ten, T.SRGBColorSpace).getHexString();
  const g = bul(eq.chest) || YOK, b = bul(eq.boots) || YOK, e = bul(eq.glove), h = bul(eq.head), pel = eq.pel || (g.n >= 3 ? 1 : 0), Bg = boyaci(boya?.w ? { ...g, k: tema[0] } : g, tema, ten), Bb = boyaci(b, tema, ten), Be = boyaci(e || YOK, tema, ten), Bp = boyaci(eq.pel === 'kis' ? { k: '#2b56a0', g: '#dfe6ee', t: '#8fd0ff' } : boya?.w ? { ...g, k: tema[0] } : g, tema, ten);
  const yuva = (t) => (t === 'onkol' || t in GV[c] ? 0 : t in BT[c] ? 1 : t in EV[c] ? 2 : 3), elt = e ? mal(e.el[0], e.el[1], 0, 1.05) : Bg.ten;
  if (g.iz) Bg.kapitone = Bg.zincir; else if (c === 'w' && g.n < 3) Bg.zincir = mal('kumas', g.n ? kir(g.k || tema[0], 0.8) : tema[0], 0, 1.6); // zincir örgü ancak çelik zırhla gelir; ondan önce kolluk ve yaka kumaştır
  const gor = (q) => {
    const t = q.t; if (q.g === 'p') return !!pel && !(t === 'ptas' && !(g.t || eq.pel)); if (q.g !== 'z') return false; const y = yuva(t);
    if (t === 'arkalik' && pel) return false; // pelerinin altında kabarıp kumaşı delerdi
    if (y === 0) { if (g.yok?.has(t)) return false; return GV[c][t] <= g.n || !!g.ek?.has(t); } if (y === 1) return BT[c][t] <= b.n || !!b.ek?.has(t); if (y === 2) return EV[c][t] <= (e ? e.n : 0); return g.n >= 4;
  };
  const boya_ = (q) => {
    const t = q.t, [m, ozel] = q.m.split(':'), y = q.g === 'p' ? 4 : yuva(t), B = [Bg, Bb, Be, Bg, Bp][y]; if (t === 'taban') return mal('yun', '#1e1814', 0, 1.3); if (y === 2 && t.startsWith('eldiven')) return elt; if (y === 0 && !g.n && (m === 'kumas' || m === 'kapitone') && c !== 'm') return mal(m, t === 'ic' ? kir(tema[0], 0.9) : kir(tema[1], 0.8), 0, 1.5);
    if (t === 'tayt') return mal(m === 'yun' ? 'yun' : 'kumas', kir(g.a || tema[1], 0.62), 0, 1.5); if (t === 'kitap' && m === 'yun') return mal('yun', '#c8b48c', 0, 1.4); if (m === 'kristal' && ozel === '5affb0') return isik('#5affb0'); if (t === 'canic') return mal('kumas', '#b9b6c4', 0, 1.6); if (m === 'yun') return mal('yun', '#' + (ozel || '5a4636'), 0, 1.3);
    // İkinci tonlar: iç yakası, kuşak ve panel kumaşın koyusudur; bel takımları kendi derisinde kalır
    if (m === 'kumas' && KOYU[t]) return mal('kumas', kir(boya?.w ? tema[0] : g.k || tema[0], KOYU[t]), 0, 1.7); if (g.o && y === 0 && bel.has(t)) return B[m]; return B[m] || B.deri;
  };
  // Takılmayan süslerin gölgesi yüzeyde iz bırakmasın diye en üst basamak dışında girinti gölgesi hafifletilir
  const ao = (q) => { const y = q.g === 'p' ? 4 : yuva(q.t); if (ETEK.has(q.t) && q.m.startsWith('kumas')) return 172; return y === 0 || y === 3 ? (g.n >= 5 ? 0 : 196) : y === 1 ? (b.n >= 4 ? 90 : 196) : y === 2 ? 180 : 0; };
  // Başlık
  let bas = null; if (h && !eq.basgiz) { const f = h.b || c, B = boyaci(boya?.w ? { ...h, k: tema[0] } : h, tema, ten); bas = { f, gor: (q) => q.t[0] === f && !h.yok?.has(q.t.slice(2)) && !(q.m === 'kristal' && !h.t), boya: (q) => B[q.m.split(':')[0]] || B.deri }; }
  // İşleme: dördüncü basamaktan sonra gövde plakaları kakma, kumaşlar dokuma desenlidir; pelerin sırtında arma taşır
  const PLK = c === 'w' ? S('gogus sirt omuz0 siper kolcak baldir diz') : S('omuz domuz korse ust kaval'), KMS = S('onluk arkalik etek kanat panel tetek govde can');
  // Yükseltme basamağı işlemeyi erken açar: +4'ten sonra yalın plakaya da kakma gelir
  const kd = eq.kd || '0000'; const isle = (q) => { if (q.g === 'p') return pel && q.t === 'pelerin' && q.m.startsWith('kumas') ? 2 : 0; if (q.g !== 'z') return 0; const y = yuva(q.t), k = y === 0 ? g : y === 1 ? b : e || YOK, kb = +kd[y] || 0; if (!(k.n >= 4 || (y === 2 && k.n >= 3 && g.n >= 4) || (kb && k.n >= 1)) || k.duz) return 0; return PLK.has(q.t) && /celik|deri/.test(q.m) ? 1 : KMS.has(q.t) && q.m.startsWith('kumas') ? 3 : 0; };
  // Zırhın altındaki giysi gövdeye çekilir ki bükülünce plakayı delmesin
  const icte = (q) => q.g === 'z' && g.n > 0 && (q.t === 'ic' || (c === 'w' && q.t === 'zbel'));
  return { gor, boya: boya_, ao, isle, icte, g, h, tema, bas, sacsiz: bas?.f === 'w' ? 2 : bas?.f === 'a' ? 1 : 0, pelerin: !!pel, c };
}
