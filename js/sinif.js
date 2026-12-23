// Sınıflar: savaşçı, okçu ve büyücü. Her sınıfın kendi silahı, üç yeteneği, rünleri, başlangıç eşyası ve hikâyesi vardır.
// Ganimet tabloları savaşçıya göre yazılıdır; esle() onları oyuncunun sınıfına çevirir.
import * as T from '../vendor/three.module.min.js';
import * as D from './data.js';
import * as A from './audio.js';
import { G, strike, foes, stun, heal, itemOf } from './game.js';
import { H } from './world.js';
import { RUNES as SR, has } from './yetenek.js';
import { firlat, nisan } from './hamle.js';
import { bolt, streak } from './serit.js';
import { TIP } from './silah.js';
import * as EL from './element.js';

const { sin, cos, atan2, abs, hypot, PI, min, max, random, round } = Math;
export const SINIF = {
  savasci: { ad: 'Savaşçı', ic: 'sword', kisa: 'Yakın dövüş', yazi: 'Kalkanın arkasında durur, beş ayrı silahtan birini seçer. En dayanıklı sınıf.',
    hik: 'Ormanın kıyısında, göğsünde kırık bir armayla bulundu. Kılıcının kabzasındaki adı okuyan ilk kişi kendisi oldu.', silah: ['kilic', 'balta', 'topuz', 'mizrak', 'hancer'], el: 'kalkan', kit: ['eski_kilic', 'tahta_kalkan'], k: {}, art: {}, blok: 0.25, sk: D.SKILLS, rn: SR },
  okcu: { ad: 'Okçu', ic: 'bow', kisa: 'Uzak dövüş', yazi: 'Yürürken atar, hiç durmaz. Vuruşu serttir ama yakalanırsa çabuk düşer.',
    hik: 'Bir çınarın altında bulundu; ağaçta tek bir ok saplıydı. Kimse o oku çıkaramadı. Kendisi çekince kolayca geldi.', silah: ['yay'], el: 'okluk', kit: ['av_yayi', 'bez_okluk'], k: { hp: 0.86, def: 0.9, atk: 1.02 }, art: { crit: 6, spd: 4 }, blok: 0.45,
    sk: {
      bash: { name: 'Sıçrayan Ok', lvl: 2, cost: 22, cd: 6, text: 'Geriye sıçrar, havadayken patlayan bir ok bırakırsın. Sıçrarken vurulmazsın.' },
      spin: { name: 'Ok Yağmuru', lvl: 3, cost: 35, cd: 9, text: 'Göğe attığın oklar hedefin çevresine altı dalga hâlinde yağar. Sen yürümeyi sürdürürsün.' },
      ult: { name: 'Şahin Fırtınası', lvl: 4, cost: 0, cd: 0, text: 'Vurdukça dolar. Üç yelpaze hâlinde yirmi bir delici ok atar, canının bir kısmını yeniler.' } },
    rn: {
      bash: [8, { a: ['Kapan', 'Sıçradığın yerde bir kapan kalır: ilk basan yaratıkları iki saniye tutar ve kanatır.'], b: ['Rüzgâr Adımı', 'Sıçradıktan sonra 5 saniye daha hızlı yürür ve daha hızlı atarsın.'] }],
      spin: [11, { a: ['Sağanak', 'Üç dalga daha yağar, alanı genişler ve altındakileri yavaşlatır.'], b: ['Kan Oku', 'Yağmurun vurduğu her yaratık canının %0,8\'ini geri verir.'] }],
      ult: [14, { a: ['Ayaz Okları', 'Fırtınadaki bütün oklar buz tutar ve vurduğunu dondurur.'], b: ['Avcının Gözü', 'Fırtınadan sonra 8 saniye kritik şansın 20 artar, okların bir yaratığı delip geçer.'] }] } },
  buyucu: { ad: 'Büyücü', ic: 'staff', kisa: 'Büyü ve alan', yazi: 'Buzla durdurur, alevle yakar, göğü indirir. Üç elementin efendisi, ama zırhı incedir.',
    hik: 'Uyandığında yağmur yağıyordu ama üstü kuruydu. Avucundaki kristal parçası, onun yerine nefes alıyor gibiydi.', silah: ['asa'], el: 'kitap', kit: ['cirak_asasi', 'cirak_kitabi'], k: { hp: 0.8, def: 0.82, atk: 1.06 }, art: { en: 3, cdr: 4 }, blok: 0.35,
    sk: {
      bash: { name: 'Buz Halkası', lvl: 2, cost: 25, cd: 8, text: 'Çevrene buz yayar, yakındaki yaratıkları olduğu yerde dondurur. Donanı ağır vuruşla parçala.' },
      spin: { name: 'Alev Dalgası', lvl: 3, cost: 35, cd: 8, text: 'Önündekilere üst üste alev savurur ve tutuşturur.' },
      ult: { name: 'Gök Gürültüsü', lvl: 4, cost: 0, cd: 0, text: 'Vurdukça dolar. Çevrendeki yaratıklara dokuz yıldırım indirir, canının bir kısmını yeniler.' } },
    rn: {
      bash: [8, { a: ['Kırağı', 'Halkanın yayıldığı yer 5 saniye buz tutar: içindekiler yavaşlar ve üşüyüp hasar alır.'], b: ['Buz Zırhı', '5 saniye %35 daha az hasar alırsın, sana vuran üşür.'] }],
      spin: [11, { a: ['Alev Yolu', 'Alevin geçtiği yer yanmaya devam eder.'], b: ['Kor Kalbi', 'Alevin değdiği her yaratık canının %1,2\'sini geri verir.'] }],
      ult: [14, { a: ['Kasırga', 'Fırtına yaratıkları ortaya çeker.'], b: ['Yüklü', 'Fırtınadan sonra 8 saniye kürelerin vurduğu yaratıktan ötekilere yıldırım sıçrar.'] }] } },
};
export const sinif = (s = G.S) => (SINIF[s?.sinif] ? s.sinif : 'savasci'), S = (s) => SINIF[sinif(s)];
export const yetenek = (a) => S().sk[a], yetenekler = () => S().sk, runeler = () => S().rn;
export const simge = (a) => (sinif() === 'savasci' || !S().sk[a] ? a : (sinif() === 'okcu' ? 'ok_' : 'bu_') + a);

// ---------- Eşya eşlemesi ----------
export const turu = (id) => { const d = D.ITEMS[id]; return d.slot === 'weapon' ? d.w || 'kilic' : d.slot === 'shield' ? d.w || 'kalkan' : null; };
export const uygun = (id, c = sinif()) => { const t = turu(id); return !t || (D.ITEMS[id].slot === 'weapon' ? SINIF[c].silah.includes(t) : SINIF[c].el === t); };
export const kimin = (id) => Object.values(SINIF).find((c) => c.silah.includes(turu(id)) || c.el === turu(id))?.ad;
const memo = {};
// Başka sınıfın silahı, oyuncunun sınıfındaki en yakın nadirlik ve seviyeye çevrilir. Tek yaratıktan düşenler kendi eşini bulur
export function esle(id, c = sinif()) {
  if (uygun(id, c)) return id; const m = (memo[c] ??= {}); if (m[id]) return m[id]; const d = D.ITEMS[id]; let b = id, bs = 1e9;
  for (const k in D.ITEMS) { const q = D.ITEMS[k]; if (q.slot !== d.slot || !uygun(k, c) || (q.only || '') !== (d.only || '')) continue; const v = abs(q.lvl - d.lvl) + 2.2 * abs(q.r - d.r); if (v < bs) { bs = v; b = k; } } return (m[id] = b);
}
// Aynı nadirlikte yakın seviyeli silahlardan biri de çıkabilir; elindeki silahın türü daha sık gelir
export function cesit(id) {
  id = esle(id); const d = D.ITEMS[id]; if (d.slot !== 'weapon' || d.only) return id; const w = G.S.eq.weapon && itemOf(G.S.eq.weapon), my = w && turu(w.id);
  const L = Object.keys(D.ITEMS).filter((k) => { const q = D.ITEMS[k]; return q.slot === 'weapon' && q.r === d.r && !q.only && uygun(k) && abs(q.lvl - d.lvl) <= 3; }), v = L.map((k) => (k === id ? 1 : 0.55) * (turu(k) === my ? 1.9 : 1) * (G.S.inv.some((i) => i.id === k) ? 0.5 : 1)); let s = v.reduce((a, b) => a + b, 0) * random(); for (let i = 0; i < L.length; i++) if ((s -= v[i]) <= 0) return L[i]; return id;
}
// Yeni savaşçının ilk eşyası
export function kur(s, c) { s.sinif = c; const k = SINIF[c].kit; s.inv = [{ u: 1, id: k[0], up: 0 }, { u: 2, id: k[1], up: 0 }]; s.eq = { weapon: 1, shield: 2 }; return s; }
export function nitelik(s) { const c = S(); for (const k in c.k) s[k] *= c.k[k]; for (const k in c.art) s[k] += c.art[k]; }
// Hikâyede oyuncunun kendi kılıcından söz eden sözler sınıfa göre değişir
const EK = { okcu: [['ılıcının', 'ayının'], ['ılıcını', 'ayını'], ['ılıcın', 'ayın'], ['ılıcı', 'ayı'], ['ılıçla', 'ayla'], ['ılıç', 'ay']], buyucu: [['ılıcının', 'sanın'], ['ılıcını', 'sanı'], ['ılıcın', 'san'], ['ılıcı', 'sayı'], ['ılıçla', 'sayla'], ['ılıç', 'sa']] };
export const dil = (t) => { const E = EK[sinif()]; if (!E) return t; const [b, k] = sinif() === 'okcu' ? ['Y', 'y'] : ['A', 'a']; for (const [x, y] of E) t = t.replaceAll('K' + x, b + y).replaceAll('k' + x, k + y); return t; };
export const KENDI = new Set(['wake', 'smith', 'olta']);

// ---------- Yetenek duruşları ----------
const poz = (p, o) => { const q = {}; for (const k in p) q[k] = [...p[k]]; for (const k in o) q[k] = [0, 1, 2].map((i) => (q[k]?.[i] || 0) + (o[k][i] || 0)); return q; };
const Y = TIP.yay.dizi, AS = TIP.asa.dizi, YG = TIP.yay.gard, AG = TIP.asa.gard, gok = { armL: [-0.75], armR: [-0.55], torso: [-0.22], head: [-0.55] };
const HAVA = { legR: [-0.95], legL: [-0.35], shinR: [1.3], shinL: [1.0] }, KALDIR = { armR: [-2.95, 0.05], foreR: [-0.2], armL: [-2.7, -0.15], foreL: [-0.35], torso: [-0.2], head: [-0.45], weapon: [1.55] };
const cek = (a, b) => (t) => (t < a ? 0 : t < b ? min(1, (t - a) / ((b - a) * 0.75)) : max(0, 1 - (t - b) / 0.05));
// Her yetenek: dur süre, K duruşlar, hiz yürürken hız çarpanı, bas başlangıç, sur her kare (dönen [vx, vz] ek hızdır), g kiriş gerilmesi
const YAP = {
  okcu: {
    bash: { dur: 0.6, hiz: 0, inv: 0.42, hop: [0.03, 0.4, 0.62], g: cek(0.04, 0.27), K: [[0, { ...YG, ...HAVA }], [0.1, { ...poz(Y[0].p.a, { torso: [0.2] }), ...HAVA }], [0.27, { ...poz(Y[0].p.a, { torso: [0.2] }), ...HAVA }], [0.31, { ...poz(Y[0].p.b, { torso: [0.2] }), ...HAVA }], [0.44, { ...Y[0].p.c, legR: [-0.5], legL: [0.35], shinR: [0.8], shinL: [0.5] }], [0.62, YG]],
      bas(P, y) { y.x = P.x; y.z = P.z; if (has('bash', 'a')) kapan(P.x, P.z); if (has('bash', 'b')) { P.ruz = 5; G.fx.ring(P.x, P.z, 2.4, '#bfffd8', 0.6); } G.fx.spark(P.x, 0.1, P.z, '#b9a37c', 12, 2.6, 0.24, 1.4, 0.5, 5); A.play('dodge'); },
      sur(P, y) { if (!y.n && P.t > 0.27) { y.n = 1; firlat({ tur: 'ok', el: P.el, col: P.el ? undefined : '#ffb45a', dir: P.dir, hedef: P.tgt, r: 11, v: 27, pat: 2.3, s: 1.3, y: 1.7, a: { mul: 1.9, brk: true, uz: 1, elp: 1 } }); A.play('bow'); } const v = P.t > 0.03 && P.t < 0.38 ? 15 * (1 - P.t / 0.44) : 0; return [-sin(P.dir) * v, -cos(P.dir) * v]; } },
    spin: { dur: 0.72, hiz: 0.45, g: cek(0.06, 0.36), K: [[0, YG], [0.16, poz(Y[0].p.a, gok)], [0.36, poz(Y[0].p.a, gok)], [0.4, poz(Y[0].p.b, gok)], [0.55, poz(Y[0].p.c, gok)], [0.74, YG]],
      bas(P, y) { const e = P.tgt; y.x = e ? e.x : P.x + sin(P.dir) * 5.5; y.z = e ? e.z : P.z + cos(P.dir) * 5.5; A.play('draw'); },
      sur(P, y) { if (y.n || P.t < 0.36) return; y.n = 1; const a = has('spin', 'a'), e = P.tgt; if (e && e.st !== 'dead' && hypot(e.x - y.x, e.z - y.z) < 3) { y.x = e.x; y.z = e.z; } for (let i = 0; i < 5; i++) { const q = (i - 2) * 0.16, h = H(P.x, P.z); streak([P.x + sin(P.dir + q) * 0.6, h + 1.8, P.z + cos(P.dir + q) * 0.6], [P.x + sin(P.dir + q) * 3.4, h + 8.5, P.z + cos(P.dir + q) * 3.4], '#fff0d0', { w: 0.07, dur: 0.22 }); } A.play('bow');
        ALAN.push({ tur: 'ok', x: y.x, z: y.z, r: a ? 3.9 : 2.9, n: a ? 9 : 6, gap: 0.21, t: 0.42, kan: has('spin', 'b'), yav: a }); G.fx.rune(y.x, y.z, a ? 4.1 : 3.1, '#ffd98a', a ? 2.4 : 1.8); } },
    ult: { dur: 1.3, hiz: 0.3, inv: 1.2, g: (t) => (t < 0.96 ? cek(0.02, 0.24)(t % 0.32) : 0), K: [[0, YG], [0.2, Y[3].p.a], [0.32, Y[3].p.a], [0.35, Y[3].p.b], [0.5, Y[1].p.a], [0.64, Y[1].p.a], [0.67, Y[1].p.b], [0.82, Y[3].p.a], [0.96, Y[3].p.a], [1.0, Y[3].p.b], [1.14, Y[3].p.c], [1.32, YG]],
      sur(P, y) { const i = y.n || 0; if (i > 2 || P.t < 0.32 * (i + 1)) return; y.n = i + 1; const c = has('ult', 'a'), k = i === 2; if (P.tgt?.st === 'dead' || !P.tgt) { P.tgt = nisan(13, P.dir); if (P.tgt) P.dir = atan2(P.tgt.x - P.x, P.tgt.z - P.z); }
        for (let n = 0; n < 7; n++) { const o = (n - 3) * 0.17, mid = abs(n - 3) < 2; firlat({ tur: 'ok', el: c ? 'buz' : P.el, col: c || P.el ? undefined : '#9fd8ff', dir: P.dir + o, hedef: mid ? P.tgt : null, duz: !mid, r: 13, v: 26, del: 9, s: 1.3, a: { mul: k ? 1 : 0.8, uz: 1, noult: true, noen: true, fin: k && n === 3, brk: k, elp: c ? 1 : 0.4 } }); }
        A.play('bow'); if (k) A.play('ult'); G.fx.slash(P.x, P.z, P.dir, 3.4, 1.8, i % 2 ? 1 : -1, '#9fd8ff', 0, 1.2, 0.4); G.fx.flash(P.x + sin(P.dir), 1.3, P.z + cos(P.dir), '#cfeaff', 3.4); G.shake = max(G.shake, 0.18); if (k) { son(P); if (has('ult', 'b')) { P.goz = 8; G.fx.text(P.x, 2.3, P.z, 'Avcının Gözü', '#ffe08a', 16); } } } },
  },
  buyucu: {
    bash: { dur: 0.6, hiz: 0, inv: 0.4, K: [[0, AG], [0.2, AS[3].p.a], [0.26, AS[3].p.a], [0.3, AS[3].p.b], [0.45, AS[3].p.c], [0.62, AG]],
      sur(P, y) { if (y.n || P.t < 0.29) return; y.n = 1; const fx = G.fx, r = 3.9; for (let i = 0; i < 9; i++) { const a = i * 0.698; fx.shards(P.x + sin(a) * r * 0.7, P.z + cos(a) * r * 0.7, 0.7, 3, '#8fd6ff', 0.7, 0.8 + (i % 3) * 0.3); } fx.ring(P.x, P.z, r + 1, '#c8f0ff', 0.55); fx.ring(P.x, P.z, r - 0.8, '#8fd6ff', 0.4); fx.flash(P.x, 0.8, P.z, '#bfeaff', 4.5); fx.spark(P.x, 0.4, P.z, '#d5f3ff', 34, 7, 0.18, 2.2, 0.6, 5); A.play('iceslam', P.x, P.z);
        strike({ mul: 1.3, r, ang: 7, el: 'buz', elp: 1, noen: true, uz: 1 }); G.shake = max(G.shake, 0.2); if (has('bash', 'a')) ALAN.push({ tur: 'buz', x: P.x, z: P.z, r, n: 10, gap: 0.5, t: 0.5 }); if (has('bash', 'b')) { P.sip = 5; P.buzz = 5; fx.ring(P.x, P.z, 2.4, '#8fd6ff', 0.7); } } },
    spin: { dur: 0.92, hiz: 0.3, K: [[0, AG], [0.14, AS[0].p.a], [0.2, { ...AS[0].p.b, torso: [0.26, -0.3] }], [0.45, { ...AS[0].p.b, torso: [0.28, 0.4] }], [0.72, { ...AS[0].p.c, torso: [0.28, -0.2] }], [0.94, AG]],
      sur(P, y, dt) { const fx = G.fx, i = y.n || 0, s = P.dir; if (P.t > 0.18 && P.t < 0.78) for (let k = 0; k < 5; k++) { const a = s + (random() - 0.5) * 1.05, v = 6 + random() * 6; fx.spark(P.x + sin(s) * 0.9, 1.05, P.z + cos(s) * 0.9, random() < 0.4 ? '#ffc04a' : random() < 0.6 ? '#ff7a2a' : '#ff4a12', 1, 0.7, 0.72, 0.5, 0.52, -1.4, sin(a) * v, cos(a) * v); }
        if (i > 3 || P.t < 0.2 + i * 0.16) return; y.n = i + 1; if (!i || i === 2) A.cast('fire', P.x, P.z); fx.slash(P.x + sin(s), P.z + cos(s), s, 4.6, 1.2, i % 2 ? 1 : -1, '#ff8a3a', 0, 0.8, 0.35); fx.flash(P.x + sin(s) * 2.4, 1, P.z + cos(s) * 2.4, '#ff9a4a', 3.4); const n = strike({ mul: 0.92, r: 6.3, ang: 1.15, el: 'ates', elp: 0.5, noen: true, uz: 1, fin: i === 3 }); if (n && has('spin', 'b')) heal(P.max * 0.012 * min(5, n));
        if (i === 1) fx.scar(P.x + sin(s) * 3, P.z + cos(s) * 3, 1.8, 5); if (i === 2 && has('spin', 'a')) for (const d of [1.8, 3.5, 5.2]) EL.tutustur(P.x + sin(s) * d, P.z + cos(s) * d, { zorla: 1, nesil: 1, t: 5 }); } },
    ult: { dur: 1.55, hiz: 0, inv: 1.5, K: [[0, AG], [0.3, KALDIR], [1.2, poz(KALDIR, { torso: [-0.05] })], [1.3, AS[3].p.b], [1.42, AS[3].p.c], [1.57, AG]],
      bas(P) { G.fx.rune(P.x, P.z, 6.5, '#ffe27a', 1.6); G.fx.rune(P.x, P.z, 3.2, '#8fb8ff', 1.4); A.play('ult'); },
      sur(P, y, dt) { const fx = G.fx, i = y.n || 0; if (P.t < 1.2) { if (random() < dt * 40) { const a = random() * 6.28; fx.spark(P.x + sin(a) * 1.6, 0.3, P.z + cos(a) * 1.6, '#cfe0ff', 1, 0.4, 0.2, 4, 0.5, 0); } if (has('ult', 'a')) for (const e of foes()) if (!e.c.big && !e.c.still && !e.th) { const dx = P.x - e.x, dz = P.z - e.z, d = hypot(dx, dz) || 1; if (d < 9 && d > 2.4) { e.kx += dx / d * 26 * dt; e.kz += dz / d * 26 * dt; } } }
        if (i > 8 || P.t < 0.36 + i * 0.115) return; y.n = i + 1; const L = foes().filter((e) => hypot(e.x - P.x, e.z - P.z) - e.c.r < 9.5 && e.k !== 'dummy'), L2 = L.length ? L : foes().filter((e) => e.k === 'dummy' && hypot(e.x - P.x, e.z - P.z) < 9), e = L2[i % max(1, L2.length)], a = random() * 6.28, x = e ? e.x : P.x + sin(a) * 4.5, z = e ? e.z : P.z + cos(a) * 4.5;
        yildirim(x, z); strike({ mul: 0.86, r: 2.1, ang: 7, el: 'simsek', elp: 0.5, noen: true, noult: true, uz: 1, brk: i % 3 === 2, fin: i === 8 }, x, z); if (i % 3 === 0) A.play('zap', x, z); G.shake = max(G.shake, 0.16); if (i === 8) { son(P); if (has('ult', 'b')) { P.yuk = 8; fx.text(P.x, 2.3, P.z, 'Yüklü', '#ffe27a', 16); } } } },
  },
};
// Gökten inen tek yıldırım; hava olayları da bunu kullanır
export function yildirim(x, z, col = '#cfe0ff') { const y = H(x, z), a = random() * 6.28; bolt([x + sin(a) * 2.4, y + 13, z + cos(a) * 2.4], [x, y + 0.1, z], col, { dur: 0.3, w: 0.2 }); bolt([x, y + 0.2, z], [x + sin(a + 2) * 1.5, y + 0.1, z + cos(a + 2) * 1.5], col, { dur: 0.2, w: 0.07 }); G.fx.flash(x, 0.7, z, '#e6f0ff', 4); G.fx.ring(x, z, 2.4, '#ffe9a0', 0.35); G.fx.spark(x, 0.3, z, '#fff2c0', 14, 5, 0.14, 4, 0.45, 9); G.fx.scar(x, z, 1.1, 4); }
const son = (P) => { heal(P.max * 0.2); if (G.S.tree.off >= 10) P.fury = 6; };
export const benim = () => YAP[sinif()];
// Yetenek başlar. Savaşçının üç yeteneği game.js içindedir
export function basla(a) { const P = G.P, k = YAP[sinif()][a], y = (P.yt = { k, a, n: 0 }); if (k.inv) P.inv = max(P.inv, k.inv); k.bas?.(P, y); }
export function sur(dt) { const P = G.P, k = P.yt.k, v = k.sur(P, P.yt, dt); return [v, k.hiz, P.t >= k.dur]; }

// ---------- Yerde kalanlar: ok yağmuru, buzlu zemin, kapan ----------
const ALAN = []; let kapanG;
function kapan(x, z) { ALAN.push({ tur: 'kapan', x, z, r: 1.5, n: 1, gap: 0.1, t: 0.25, life: 12 }); G.fx.ring(x, z, 1.6, '#ffd98a', 0.5); }
function alan(dt) {
  const fx = G.fx, P = G.P;
  for (const a of ALAN) {
    if (a.tur === 'kapan') { a.life -= dt; if (a.life <= 0) { a.n = 0; continue; } if (random() < dt * 5) fx.spark(a.x + (random() - 0.5) * 1.6, 0.1, a.z + (random() - 0.5) * 1.6, '#ffd98a', 1, 0.2, 0.1, 0.8, 0.6, 0); if ((a.t -= dt) > 0) continue; a.t = 0.1; const L = foes().filter((e) => hypot(e.x - a.x, e.z - a.z) - e.c.r < a.r && e.k !== 'dummy'); if (!L.length) continue; a.n = 0; for (const e of L) { if (!e.c.big && !e.c.still) stun(e, 2); else e.poise += 8; } strike({ mul: 1.1, r: a.r, ang: 7, noen: true, uz: 1, kan: 1 }, a.x, a.z); fx.ring(a.x, a.z, 2.4, '#ffd98a', 0.4); fx.spark(a.x, 0.2, a.z, '#dfe6ee', 16, 4, 0.14, 3, 0.4, 9); A.play('metal', a.x, a.z); continue; }
    if (a.tur === 'buz' && random() < dt * 14) { const q = random() * 6.28, r = Math.sqrt(random()) * a.r; fx.spark(a.x + sin(q) * r, 0.1, a.z + cos(q) * r, '#d5f3ff', 1, 0.2, 0.14, 0.7, 0.8, 0); }
    if (a.tur === 'ok' && random() < dt * 26) { const q = random() * 6.28, r = Math.sqrt(random()) * a.r, x = a.x + sin(q) * r, z = a.z + cos(q) * r, y = H(x, z); streak([x - 0.7, y + 6.5, z - 1.1], [x, y + 0.05, z], '#fff0d0', { w: 0.055, dur: 0.17 }); fx.spark(x, 0.08, z, '#c9b48a', 3, 1.2, 0.1, 1.6, 0.35, 7); }
    if ((a.t -= dt) > 0) continue; a.t = a.gap; a.n--;
    if (a.tur === 'ok') { const n = strike({ mul: 0.62, r: a.r, ang: 7, noen: true, uz: 1, elp: 0.2 }, a.x, a.z); if (n && a.kan) heal(P.max * 0.008 * min(5, n)); if (a.yav) for (const e of foes()) if (hypot(e.x - a.x, e.z - a.z) < a.r) e.usu = max(e.usu || 0, 0.6); A.land('arrow', a.x, a.z); }
    else { if (a.n % 3 === 0) fx.quad(4, a.x, a.z, 0.1, a.r, a.r, 0, '#9fe4ff', 1.4); strike({ mul: 0.16, r: a.r, ang: 7, noen: true, uz: 1, el: 'buz', elp: 0.12 }, a.x, a.z); }
  }
  for (let i = ALAN.length - 1; i >= 0; i--) if (ALAN[i].n <= 0) ALAN.splice(i, 1);
}
export function temizle() { ALAN.length = 0; }

// ---------- Büyücünün kalkanı ----------
let kure, kv = 0;
export function init(scene) {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { k: { value: 0 }, t: { value: 0 }, c: { value: new T.Color('#7fc4ff') } },
    vertexShader: 'varying vec3 n,v;varying float h;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);h=position.y;gl_Position=projectionMatrix*p;}',
    fragmentShader: 'uniform float k,t;uniform vec3 c;varying vec3 n,v;varying float h;void main(){float f=pow(1.-abs(dot(n,v)),2.4),b=.5+.5*sin(h*13.-t*5.);gl_FragColor=vec4(c*(f*1.25+.06+b*f*.5)*k,1.);\n#include <colorspace_fragment>\n}' });
  kure = new T.Mesh(new T.SphereGeometry(1.05, 28, 18), m); kure.visible = false; kure.renderOrder = 6; scene.add(kure);
}
export function update(dt) {
  const P = G.P; alan(dt); for (const k of ['ruz', 'goz', 'yuk', 'buzz']) if (P[k] > 0) P[k] -= P.state === 'dead' ? P[k] : dt;
  if (P.ruz > 0 && P.moving > 0.3 && random() < dt * 22) G.fx.spark(P.x, 0.3 + random(), P.z, '#cfffe0', 1, 0.3, 0.14, 0.3, 0.45, 0); if (P.yuk > 0 && random() < dt * 6) { const y = H(P.x, P.z), a = random() * 6.28; bolt([P.x, y + 1.7, P.z], [P.x + sin(a) * 0.8, y + 0.6 + random() * 0.8, P.z + cos(a) * 0.8], '#cfe0ff', { w: 0.035, dur: 0.12 }); }
  const on = P.state === 'block' && sinif() === 'buyucu'; kv += ((on ? 1 : 0) - kv) * (1 - Math.exp(-(on ? 18 : 12) * dt)); kure.visible = kv > 0.02; if (kure.visible) { const u = kure.material.uniforms; u.k.value = kv * (P.t < 0.24 ? 1.7 : 1); u.t.value = G.time; kure.position.set(P.x, P.y + 0.95, P.z); kure.scale.setScalar(0.75 + 0.25 * kv); }
}
// Sınıfın saldırı hızı ve yürüyüş etkileri
export const hizK = () => (G.P.ruz > 0 ? 0.76 : 1), yurK = () => (G.P.ruz > 0 ? 1.3 : 1), blokK = () => S().blok, kritK = () => (G.P.goz > 0 ? 20 : 0);
