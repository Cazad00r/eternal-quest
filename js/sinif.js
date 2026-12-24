// Sınıflar: savaşçı, okçu ve büyücü. Her sınıfın kendi silahı, üç yeteneği, rünleri, başlangıç eşyası ve hikâyesi vardır.
// Ganimet tabloları savaşçıya göre yazılıdır; esle() onları oyuncunun sınıfına çevirir.
import * as T from '../vendor/three.module.min.js';
import * as D from './data.js';
import * as A from './audio.js';
import { BEK } from './denge.js';
import { bagisik, G, strike, foes, stun, heal, itemOf } from './game.js';
import { H } from './world.js';
import { has, yol, can, kalkan, siper, sonra } from './yetenek.js';
import { DAL } from './dallar.js';
import { firlat, nisan } from './hamle.js';
import { bolt, streak } from './serit.js';
import { TIP } from './silah.js';
import * as EL from './element.js';

const { sin, cos, atan2, abs, hypot, PI, min, max, random, round } = Math;
export const SINIF = {
  savasci: { ad: 'Savaşçı', ic: 'sword', kisa: 'Yakın dövüş', yazi: 'Kalkanın arkasında durur, beş ayrı silahtan birini seçer. En dayanıklı sınıf.',
    hik: 'Ormanın kıyısında, göğsünde kırık bir armayla bulundu. Kılıcının kabzasındaki adı okuyan ilk kişi kendisi oldu.', silah: ['kilic', 'balta', 'topuz', 'mizrak', 'hancer'], el: 'kalkan', kit: ['eski_kilic', 'tahta_kalkan'], k: {}, art: {}, blok: 0.25, sk: D.SKILLS, rn: DAL.savasci },
  okcu: { ad: 'Okçu', ic: 'bow', kisa: 'Uzak dövüş', yazi: 'Yürürken atar, hiç durmaz. Vuruşu serttir ama yakalanırsa çabuk düşer.',
    hik: 'Bir çınarın altında bulundu; ağaçta tek bir ok saplıydı. Kimse o oku çıkaramadı. Kendisi çekince kolayca geldi.', silah: ['yay'], el: 'okluk', kit: ['av_yayi', 'bez_okluk'], k: { hp: 0.86, def: 0.9, atk: 1.02 }, art: { crit: 6, spd: 4 }, blok: 0.45,
    sk: {
      bash: { name: 'Sıçrayan Ok', lvl: 2, cost: 26, cd: 11, text: 'Geriye sıçrar, havadayken patlayan bir ok bırakırsın. Yalnız sıçrayışın ilk anında vurulmazsın.' },
      spin: { name: 'Ok Yağmuru', lvl: 3, cost: 35, cd: 12, text: 'Göğe attığın oklar hedefin çevresine altı dalga hâlinde yağar. Sen yürümeyi sürdürürsün.' },
      ult: { name: 'Şahin Fırtınası', lvl: 4, cost: 0, cd: 0, text: 'Vurdukça dolar. Üç yelpaze hâlinde yirmi bir delici ok atar, canının bir kısmını yeniler.' } },
    rn: DAL.okcu },
  buyucu: { ad: 'Büyücü', ic: 'staff', kisa: 'Büyü ve alan', yazi: 'Buzla durdurur, alevle yakar, göğü indirir. Üç elementin efendisi, ama zırhı incedir.',
    hik: 'Uyandığında yağmur yağıyordu ama üstü kuruydu. Avucundaki kristal parçası, onun yerine nefes alıyor gibiydi.', silah: ['asa'], el: 'kitap', kit: ['cirak_asasi', 'cirak_kitabi'], k: { hp: 0.8, def: 0.82, atk: 1.06 }, art: { en: 3, cdr: 4 }, blok: 0.35,
    sk: {
      bash: { name: 'Buz Halkası', lvl: 2, cost: 25, cd: 12, text: 'Çevrene buz yayar, yakındaki yaratıkları olduğu yerde dondurur. Donanı ağır vuruşla parçala.' },
      spin: { name: 'Alev Dalgası', lvl: 3, cost: 35, cd: 11, text: 'Önündekilere üst üste alev savurur ve tutuşturur.' },
      ult: { name: 'Gök Gürültüsü', lvl: 4, cost: 0, cd: 0, text: 'Vurdukça dolar. Çevrendeki yaratıklara dokuz yıldırım indirir, canının bir kısmını yeniler.' } },
    rn: DAL.buyucu },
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
      bas(P, y) { y.x = P.x; y.z = P.z; if (has('bash', 'a')) { kapan(P.x, P.z); if (has('bash', 'a', 3)) kapan(P.x + cos(P.dir) * 2.6, P.z - sin(P.dir) * 2.6); } if (has('bash', 'b')) { P.ruz = has('bash', 'b', 2) ? 8 : 5; if (has('bash', 'b', 3)) P.cd.spin = max(0, P.cd.spin - 3); G.fx.ring(P.x, P.z, 2.4, '#bfffd8', 0.6); } G.fx.spark(P.x, 0.1, P.z, '#b9a37c', 12, 2.6, 0.24, 1.4, 0.5, 5); A.play('dodge'); },
      sur(P, y) { if (!y.n && P.t > 0.27) { y.n = 1; const c = has('bash', 'c'), N = c ? (has('bash', 'c', 2) ? 5 : 3) : 1, buz = c && has('bash', 'c', 3); for (let i = 0; i < N; i++) { const o = i - (N - 1) / 2; firlat({ tur: 'ok', el: buz ? 'buz' : P.el, col: buz || P.el ? undefined : '#ffb45a', dir: P.dir + o * 0.24, hedef: o ? null : P.tgt, duz: !!o, r: 11, v: 27, pat: c ? 1.9 : 2.3, s: 1.3, y: 1.7, a: { mul: c ? 1.15 : 1.9, brk: true, uz: 1, elp: 1 } }); } A.play('bowb'); } const v = P.t > 0.03 && P.t < 0.38 ? 15 * (1 - P.t / 0.44) : 0; return [-sin(P.dir) * v, -cos(P.dir) * v]; } },
    spin: { dur: 0.72, hiz: 0.45, g: cek(0.06, 0.36), K: [[0, YG], [0.16, poz(Y[0].p.a, gok)], [0.36, poz(Y[0].p.a, gok)], [0.4, poz(Y[0].p.b, gok)], [0.55, poz(Y[0].p.c, gok)], [0.74, YG]],
      bas(P, y) { const e = P.tgt; y.x = e ? e.x : P.x + sin(P.dir) * 5.5; y.z = e ? e.z : P.z + cos(P.dir) * 5.5; A.play('draw'); },
      sur(P, y) { if (y.n || P.t < 0.36) return; y.n = 1; const a = has('spin', 'a'), e = P.tgt; if (e && e.st !== 'dead' && hypot(e.x - y.x, e.z - y.z) < 3) { y.x = e.x; y.z = e.z; } for (let i = 0; i < 5; i++) { const q = (i - 2) * 0.16, h = H(P.x, P.z); streak([P.x + sin(P.dir + q) * 0.6, h + 1.8, P.z + cos(P.dir + q) * 0.6], [P.x + sin(P.dir + q) * 3.4, h + 8.5, P.z + cos(P.dir + q) * 3.4], '#fff0d0', { w: 0.07, dur: 0.22 }); } A.play('bow');
        const at = has('spin', 'c'); ALAN.push({ tur: 'ok', x: y.x, z: y.z, r: a ? 3.9 : 2.9, n: a ? (has('spin', 'a', 2) ? 11 : 9) : has('spin', 'd') ? 3 : 6, gap: 0.21, t: 0.42, kan: has('spin', 'b'), yav: a, ser: has('spin', 'a', 3), alev: at, yer: has('spin', 'c', 2), yk: has('spin', 'c', 3) }); G.fx.rune(y.x, y.z, a ? 4.1 : 3.1, at ? '#ff9a4a' : '#ffd98a', a ? 2.6 : has('spin', 'd') ? 1.1 : 1.8); } },
    ult: { dur: 1.3, hiz: 0.3, inv: 1.2, g: (t) => (t < 0.96 ? cek(0.02, 0.24)(t % 0.32) : 0), K: [[0, YG], [0.2, Y[3].p.a], [0.32, Y[3].p.a], [0.35, Y[3].p.b], [0.5, Y[1].p.a], [0.64, Y[1].p.a], [0.67, Y[1].p.b], [0.82, Y[3].p.a], [0.96, Y[3].p.a], [1.0, Y[3].p.b], [1.14, Y[3].p.c], [1.32, YG]],
      sur(P, y) { const i = y.n || 0; if (i > 2 || P.t < 0.32 * (i + 1)) return; y.n = i + 1; const c = has('ult', 'a'), k = i === 2; if (P.tgt?.st === 'dead' || !P.tgt) { P.tgt = nisan(13, P.dir); if (P.tgt) P.dir = atan2(P.tgt.x - P.x, P.tgt.z - P.z); }
        for (let n = 0; n < 7; n++) { const o = (n - 3) * 0.17, mid = abs(n - 3) < 2; firlat({ tur: 'ok', el: c ? 'buz' : P.el, col: c || P.el ? undefined : '#9fd8ff', dir: P.dir + o, hedef: mid ? P.tgt : null, duz: !mid, r: 13, v: 26, del: 9, pat: k && has('ult', 'a', 3) ? 1.7 : 0, s: 1.3, a: { mul: (k ? 1 : 0.8) * (has('ult', 'a', 2) ? 1.2 : 1), uz: 1, noult: true, noen: true, fin: k && n === 3, brk: k, elp: c ? 1 : 0.4 } }); }
        A.play(k ? 'bowb' : 'bow'); G.fx.slash(P.x, P.z, P.dir, 3.4, 1.8, i % 2 ? 1 : -1, '#9fd8ff', 0, 1.2, 0.4); G.fx.flash(P.x + sin(P.dir), 1.3, P.z + cos(P.dir), '#cfeaff', 3.4); G.shake = max(G.shake, 0.18); if (k) { son(P); if (has('ult', 'b')) { P.goz = has('ult', 'b', 2) ? 12 : 8; G.fx.text(P.x, 2.3, P.z, 'Avcının Gözü', '#ffe08a', 16); } } } },
    ult_c: { dur: 1.35, hiz: 0, inv: 1.2, g: cek(0.05, 0.95), K: [[0, YG], [0.3, Y[3].p.a], [0.95, Y[3].p.a], [0.99, Y[3].p.b], [1.16, Y[3].p.c], [1.37, YG]],
      sur(P, y, dt) { const fx = G.fx, s = P.dir, c = P.el ? undefined : '#ffe08a'; if (P.t < 0.95) { if (random() < dt * 60) { const a = random() * 6.28; fx.spark(P.x + sin(s) * 0.7 + sin(a) * 1.3, 0.6 + random() * 1.3, P.z + cos(s) * 0.7 + cos(a) * 1.3, '#ffe9b0', 1, 0.2, 0.2, 0, 0.35, 0, -sin(a) * 3, -cos(a) * 3); } return; } if (y.n) return; y.n = 1; if (!P.tgt || P.tgt.st === 'dead') { P.tgt = nisan(16, P.dir); if (P.tgt) P.dir = atan2(P.tgt.x - P.x, P.tgt.z - P.z); }
        firlat({ tur: 'ok', el: P.el, col: c, dir: P.dir, hedef: P.tgt, r: 18, v: 34, del: 30, s: 3, a: { mul: has('ult', 'c', 2) ? 18.6 : 14, uz: 1, noult: true, noen: true, fin: true, brk: true, elp: 1 } }); if (has('ult', 'c', 3)) { const e = P.tgt, x = e ? e.x : P.x + sin(P.dir) * 10, z = e ? e.z : P.z + cos(P.dir) * 10; sonra(hypot(x - P.x, z - P.z) / 34, () => { fx.shards(x, z, 2.6, 12, '#ffd98a', 0.7, 1); fx.ring(x, z, 5, '#ffe9b0', 0.5); fx.scar(x, z, 2.4, 5); A.play('slam', x, z); strike({ mul: 2.4, r: 3.4, ang: 7, uz: 1, noult: true, noen: true }, x, z); }); }
        A.play('bowb'); A.play('ult'); fx.flash(P.x + sin(P.dir), 1.3, P.z + cos(P.dir), '#fff0c0', 6); fx.ring(P.x, P.z, 4, '#ffe08a', 0.5); G.shake = max(G.shake, 0.3); son(P); } },
  },
  buyucu: {
    bash: { dur: 0.6, hiz: 0, inv: 0.4, K: [[0, AG], [0.2, AS[3].p.a], [0.26, AS[3].p.a], [0.3, AS[3].p.b], [0.45, AS[3].p.c], [0.62, AG]],
      sur(P, y) { if (y.n || P.t < 0.29) return; y.n = 1; const fx = G.fx, r = 3.9; for (let i = 0; i < 9; i++) { const a = i * 0.698; fx.shards(P.x + sin(a) * r * 0.7, P.z + cos(a) * r * 0.7, 0.7, 3, '#8fd6ff', 0.7, 0.8 + (i % 3) * 0.3); } fx.ring(P.x, P.z, r + 1, '#c8f0ff', 0.55); fx.ring(P.x, P.z, r - 0.8, '#8fd6ff', 0.4); fx.flash(P.x, 0.8, P.z, '#bfeaff', 4.5); fx.spark(P.x, 0.4, P.z, '#d5f3ff', 34, 7, 0.18, 2.2, 0.6, 5); A.play('iceslam', P.x, P.z);
        strike({ mul: 1.3, r, ang: 7, el: 'buz', elp: 1, noen: true, uz: 1 }); G.shake = max(G.shake, 0.2); if (has('bash', 'a')) { const g = has('bash', 'a', 2); ALAN.push({ tur: 'buz', x: P.x, z: P.z, r: g ? r + 1 : r, n: g ? 16 : 10, gap: 0.5, t: 0.5, son: has('bash', 'a', 3) }); } if (has('bash', 'b')) P.buzz = siper(); } },
    bash_c: { dur: 0.72, hiz: 0, inv: 0.62, K: [[0, AG], [0.16, AS[3].p.a], [0.2, AS[3].p.b], [0.3, { ...AS[3].p.c, torso: [0.5], legR: [-0.6], legL: [0.5] }], [0.46, { ...AS[3].p.c, torso: [0.5], legR: [-0.6], legL: [0.5] }], [0.56, AS[3].p.c], [0.74, AG]],
      sur(P, y, dt) { const v = P.t > 0.24 && P.t < 0.46 ? (has('bash', 'c', 2) ? 36 : 22.7) : 0; if (!y.n && P.t > 0.2) { y.n = 1; halka(P, 1); } if (y.n === 1 && P.t > 0.47) { y.n = 2; halka(P, 0.8); } if (v && random() < dt * 70) { G.fx.spark(P.x, 0.2 + random() * 1.2, P.z, '#d5f3ff', 2, 0.8, 0.2, 0.6, 0.6, 0); G.fx.shards(P.x, P.z, 0.4, 1, '#8fd6ff', 0.8, 0.5); } return [sin(P.dir) * v, cos(P.dir) * v]; } },
    spin: { dur: 0.92, hiz: 0.3, K: [[0, AG], [0.14, AS[0].p.a], [0.2, { ...AS[0].p.b, torso: [0.26, -0.3] }], [0.45, { ...AS[0].p.b, torso: [0.28, 0.4] }], [0.72, { ...AS[0].p.c, torso: [0.28, -0.2] }], [0.94, AG]],
      sur(P, y, dt) { const fx = G.fx, i = y.n || 0, s = P.dir; if (P.t > 0.18 && P.t < 0.78) for (let k = 0; k < 5; k++) { const a = s + (random() - 0.5) * 1.05, v = 6 + random() * 6; fx.spark(P.x + sin(s) * 0.9, 1.05, P.z + cos(s) * 0.9, random() < 0.4 ? '#ffc04a' : random() < 0.6 ? '#ff7a2a' : '#ff4a12', 1, 0.7, 0.72, 0.5, 0.52, -1.4, sin(a) * v, cos(a) * v); }
        if (i > (has('spin', 'd') ? 1 : 3) || P.t < 0.2 + i * 0.16) return; y.n = i + 1; if (!i || i === 2) A.cast('fire', P.x, P.z, true); fx.slash(P.x + sin(s), P.z + cos(s), s, 4.6, 1.2, i % 2 ? 1 : -1, '#ff8a3a', 0, 0.8, 0.35); fx.flash(P.x + sin(s) * 2.4, 1, P.z + cos(s) * 2.4, '#ff9a4a', 3.4); const n = strike({ mul: 0.92, r: 6.3, ang: 1.15, el: 'ates', elp: 0.5, noen: true, uz: 1, fin: i === 3, yk: has('spin', 'a', 3) }); if (n && has('spin', 'b')) can(P.max * (has('spin', 'b', 2) ? 0.018 : 0.012) * min(5, n), 'spin', 'b');
        if (i === 1) fx.scar(P.x + sin(s) * 3, P.z + cos(s) * 3, 1.8, 5); if (i === 2 && has('spin', 'a')) { const g = has('spin', 'a', 2); for (const d of [1.8, 3.5, 5.2]) for (const o of g ? [-0.32, 0.32] : [0]) EL.tutustur(P.x + sin(s + o) * d, P.z + cos(s + o) * d, { zorla: 1, nesil: 1, t: g ? 8 : 5 }); } } },
    spin_c: { dur: 1.12, hiz: 0.2, K: [[0, AG], [0.18, AS[0].p.a], [0.26, { ...AS[0].p.b, torso: [0.34] }], [0.9, { ...AS[0].p.b, torso: [0.36] }], [1.14, AG]],
      sur(P, y) { const fx = G.fx, i = y.n || 0, s = P.dir; if (P.t > 0.22 && P.t < 0.95) for (let k = 0; k < 6; k++) { const a = s + (random() - 0.5) * 0.36, v = 13 + random() * 7; fx.spark(P.x + sin(s) * 0.9, 1.15, P.z + cos(s) * 0.9, random() < 0.4 ? '#ffd06a' : random() < 0.6 ? '#ff7a2a' : '#ff4a12', 1, 0.5, 0.66, 0.3, 0.55, -0.6, sin(a) * v, cos(a) * v); }
        if (i > 4 || P.t < 0.26 + i * 0.15) return; y.n = i + 1; if (i % 2 === 0) A.cast('fire', P.x, P.z, true); fx.flash(P.x + sin(s) * (2 + i * 1.6), 1, P.z + cos(s) * (2 + i * 1.6), '#ff9a4a', 3.2); strike({ mul: has('spin', 'c', 2) ? 1.3 : 0.98, r: 10, ang: 0.5, el: 'ates', elp: 0.5, noen: true, uz: 1, fin: i === 4 }); fx.scar(P.x + sin(s) * (2 + i * 1.6), P.z + cos(s) * (2 + i * 1.6), 1.1, 4);
        if (i === 4 && has('spin', 'c', 3)) { const e = P.tgt && P.tgt.st !== 'dead' && hypot(P.tgt.x - P.x, P.tgt.z - P.z) < 10 ? P.tgt : null, x = e ? e.x : P.x + sin(s) * 7, z = e ? e.z : P.z + cos(s) * 7; fx.ring(x, z, 4.4, '#ff9a4a', 0.45); fx.flash(x, 0.9, z, '#ffb45a', 5); fx.spark(x, 0.5, z, '#ff8a3a', 34, 6, 0.3, 4, 0.7, 5); A.land('fire', x, z); strike({ mul: 1.8, r: 3, ang: 7, el: 'ates', elp: 1, noen: true, uz: 1 }, x, z); } } },
    ult: { dur: 1.55, hiz: 0, inv: 1.5, K: [[0, AG], [0.3, KALDIR], [1.2, poz(KALDIR, { torso: [-0.05] })], [1.3, AS[3].p.b], [1.42, AS[3].p.c], [1.57, AG]],
      bas(P) { G.fx.rune(P.x, P.z, 6.5, '#ffe27a', 1.6); G.fx.rune(P.x, P.z, 3.2, '#8fb8ff', 1.4); A.play('ult'); },
      sur(P, y, dt) { const fx = G.fx, i = y.n || 0; if (P.t < 1.2) { if (random() < dt * 40) { const a = random() * 6.28; fx.spark(P.x + sin(a) * 1.6, 0.3, P.z + cos(a) * 1.6, '#cfe0ff', 1, 0.4, 0.2, 4, 0.5, 0); } if (has('ult', 'a')) for (const e of foes()) if (!e.c.big && !e.c.still && !e.th) { const dx = P.x - e.x, dz = P.z - e.z, d = hypot(dx, dz) || 1; if (d < (has('ult', 'a', 2) ? 13 : 9) && d > 2.4) { e.kx += dx / d * 26 * dt; e.kz += dz / d * 26 * dt; } } }
        const N = has('ult', 'a', 3) ? 12 : 9; if (i >= N || P.t < 0.36 + i * 1.035 / N) return; y.n = i + 1; const L = foes().filter((e) => hypot(e.x - P.x, e.z - P.z) - e.c.r < 9.5 && e.k !== 'dummy'), L2 = L.length ? L : foes().filter((e) => e.k === 'dummy' && hypot(e.x - P.x, e.z - P.z) < 9), e = L2[i % max(1, L2.length)], a = random() * 6.28, x = e ? e.x : P.x + sin(a) * 4.5, z = e ? e.z : P.z + cos(a) * 4.5;
        yildirim(x, z); strike({ mul: 0.86, r: 2.1, ang: 7, el: 'simsek', elp: 0.5, noen: true, noult: true, uz: 1, brk: i % 3 === 2, fin: i === N - 1 }, x, z); if (i % 3 === 0) A.play('zap', x, z); G.shake = max(G.shake, 0.16); if (i === N - 1) { son(P); if (has('ult', 'b')) { P.yuk = has('ult', 'b', 2) ? 12 : 8; if (has('ult', 'b', 3)) kalkan(P.max * 0.25, 10); fx.text(P.x, 2.3, P.z, 'Yüklü', '#ffe27a', 16); } } } },
    ult_c: { dur: 1.55, hiz: 0, inv: 1.5, K: [[0, AG], [0.3, KALDIR], [0.98, poz(KALDIR, { torso: [-0.05] })], [1.08, AS[3].p.b], [1.3, AS[3].p.c], [1.57, AG]],
      bas(P, y) { const e = P.tgt; y.x = e ? e.x : P.x + sin(P.dir) * 5; y.z = e ? e.z : P.z + cos(P.dir) * 5; const r = has('ult', 'c', 2) ? 5.6 : 4.4; G.fx.rune(y.x, y.z, r, '#ff9a4a', 1.5); G.fx.rune(P.x, P.z, 2.6, '#ffd08a', 1.3); A.play('ult'); },
      sur(P, y, dt) { const fx = G.fx, g = has('ult', 'c', 2), r = g ? 5.6 : 4.4, h = H(y.x, y.z), T0 = 0.72, T1 = 1.08; const e = P.tgt; if (e && e.st !== 'dead' && P.t < T0 && hypot(e.x - y.x, e.z - y.z) < 4) { y.x += (e.x - y.x) * min(1, dt * 6); y.z += (e.z - y.z) * min(1, dt * 6); }
        if (P.t > T0 && !y.n) { const q = min(1, (P.t - T0) / (T1 - T0)), X = y.x - 9 * (1 - q), Y0 = 17 * (1 - q), Z = y.z - 5 * (1 - q); tas(X, h + Y0 + 0.5, Z, g ? 1.35 : 1.1); for (let i = 0; i < 4; i++) fx.spark(X + (random() - 0.5) * 1.4, Y0 + 0.6 + random(), Z + (random() - 0.5) * 1.4, random() < 0.5 ? '#ff8a3a' : '#ffd06a', 1, 0.8, 0.9, 1.4, 0.6, -0.5); }
        if (y.n || P.t < T1) return; y.n = 1; tas(); fx.shards(y.x, y.z, r * 0.7, 16, '#ff8a4a', 0.9, 1.3); fx.ring(y.x, y.z, r + 2, '#ffb45a', 0.7); fx.ring(y.x, y.z, r, '#fff0c0', 0.4); fx.flash(y.x, 1, y.z, '#ffd9a0', 10); fx.scar(y.x, y.z, r * 0.9, 8); fx.puff(y.x, 0.3, y.z, '#8a7560', 14, 2, 5, 0.6, 1.3); fx.spark(y.x, 0.6, y.z, '#ff9a4a', 60, 9, 0.3, 6, 0.9, 7); A.land('fire', y.x, y.z); A.play('slam', y.x, y.z); G.shake = max(G.shake, 0.6);
        strike({ mul: g ? 18.6 : 14, r, ang: 7, el: 'ates', elp: 1, noen: true, noult: true, uz: 1, brk: true, fin: true }, y.x, y.z); if (has('ult', 'c', 3)) for (let i = 0; i < 6; i++) { const a = i * 1.047; EL.tutustur(y.x + sin(a) * r * 0.55, y.z + cos(a) * r * 0.55, { zorla: 1, nesil: 1, t: 6 }); } son(P); } },
  },
};
// Gökten inen tek yıldırım; hava olayları da bunu kullanır
export function yildirim(x, z, col = '#cfe0ff') { const y = H(x, z), a = random() * 6.28; bolt([x + sin(a) * 2.4, y + 13, z + cos(a) * 2.4], [x, y + 0.1, z], col, { dur: 0.3, w: 0.2 }); bolt([x, y + 0.2, z], [x + sin(a + 2) * 1.5, y + 0.1, z + cos(a + 2) * 1.5], col, { dur: 0.2, w: 0.07 }); G.fx.flash(x, 0.7, z, '#e6f0ff', 4); G.fx.ring(x, z, 2.4, '#ffe9a0', 0.35); G.fx.spark(x, 0.3, z, '#fff2c0', 14, 5, 0.14, 4, 0.45, 9); G.fx.scar(x, z, 1.1, 4); }
const son = (P) => { heal(P.max * 0.2); if (G.S.tree.off >= 10) P.fury = 6; };
// Buz halkası: Buz Adımı'nın iki ucunda açılır
function halka(P, k) { const fx = G.fx, r = 3.6; for (let i = 0; i < 9; i++) { const a = i * 0.698; fx.shards(P.x + sin(a) * r * 0.7, P.z + cos(a) * r * 0.7, 0.7, 3, '#8fd6ff', 0.7, 0.8); } fx.ring(P.x, P.z, r + 1, '#c8f0ff', 0.5); fx.flash(P.x, 0.8, P.z, '#bfeaff', 4); A.play('iceslam', P.x, P.z); strike({ mul: 1.3 * k, r, ang: 7, el: 'buz', elp: 1, noen: true, uz: 1 }); }
// Gökten inen taş; konum verilmezse gizlenir
let kaya; function tas(x, y, z, s) { if (x == null) { if (kaya) kaya.visible = false; return; } if (!kaya) { const g = new T.IcosahedronGeometry(1, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 0.82 + 0.3 * abs(sin(p.getX(i) * 7.1 + p.getY(i) * 5.3 + p.getZ(i) * 9.7)); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); kaya = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#3a2a24', emissive: '#ff5a1a', emissiveIntensity: 0.9, roughness: 0.9, flatShading: true })); G.scene.add(kaya); } kaya.visible = true; kaya.position.set(x, y, z); kaya.scale.setScalar(s); kaya.rotation.set(G.time * 5, G.time * 3, 0); }
export const benim = () => YAP[sinif()];
// Kısa yol: aynı duruşlar, daha erken biter
const kisalt = (k) => ({ ...k, dur: k.dur * 0.62 });
// Yetenek başlar. Savaşçının üç yeteneği game.js içindedir
export function basla(a) { const P = G.P, Y0 = YAP[sinif()], k = Y0[a + '_' + yol(a)] || (a === 'spin' && yol(a) === 'd' ? kisalt(Y0[a]) : Y0[a]), y = (P.yt = { k, a, n: 0 }); if (k.inv && a !== 'ult') P.inv = max(P.inv, bagisik(BEK.sicra)); k.bas?.(P, y); }
export function sur(dt) { const P = G.P, k = P.yt.k, v = k.sur(P, P.yt, dt); return [v, k.hiz, P.t >= k.dur]; }

// ---------- Yerde kalanlar: ok yağmuru, buzlu zemin, kapan ----------
const ALAN = []; let kapanG;
function kapan(x, z) { const g = has('bash', 'a', 2); ALAN.push({ tur: 'kapan', x, z, r: g ? 2.3 : 1.5, uz: g ? 3 : 2, n: 1, gap: 0.1, t: 0.25, life: 12 }); G.fx.ring(x, z, g ? 2.4 : 1.6, '#ffd98a', 0.5); }
function alan(dt) {
  const fx = G.fx, P = G.P;
  for (const a of ALAN) {
    if (a.tur === 'kapan') { a.life -= dt; if (a.life <= 0) { a.n = 0; continue; } if (random() < dt * 5) fx.spark(a.x + (random() - 0.5) * 1.6, 0.1, a.z + (random() - 0.5) * 1.6, '#ffd98a', 1, 0.2, 0.1, 0.8, 0.6, 0); if ((a.t -= dt) > 0) continue; a.t = 0.1; const L = foes().filter((e) => hypot(e.x - a.x, e.z - a.z) - e.c.r < a.r && e.k !== 'dummy'); if (!L.length) continue; a.n = 0; for (const e of L) { if (!e.c.big && !e.c.still) stun(e, a.uz || 2); else e.poise += 8; } strike({ mul: 1.1, r: a.r, ang: 7, noen: true, uz: 1, kan: 1 }, a.x, a.z); fx.ring(a.x, a.z, 2.4, '#ffd98a', 0.4); fx.spark(a.x, 0.2, a.z, '#dfe6ee', 16, 4, 0.14, 3, 0.4, 9); A.play('metal', a.x, a.z); continue; }
    if (a.tur === 'buz' && random() < dt * 14) { const q = random() * 6.28, r = Math.sqrt(random()) * a.r; fx.spark(a.x + sin(q) * r, 0.1, a.z + cos(q) * r, '#d5f3ff', 1, 0.2, 0.14, 0.7, 0.8, 0); }
    if (a.tur === 'ok' && random() < dt * 26) { const q = random() * 6.28, r = Math.sqrt(random()) * a.r, x = a.x + sin(q) * r, z = a.z + cos(q) * r, y = H(x, z); streak([x - 0.7, y + 6.5, z - 1.1], [x, y + 0.05, z], '#fff0d0', { w: 0.055, dur: 0.17 }); fx.spark(x, 0.08, z, '#c9b48a', 3, 1.2, 0.1, 1.6, 0.35, 7); }
    if ((a.t -= dt) > 0) continue; a.t = a.gap; a.n--;
    if (a.tur === 'ok') { const n = strike({ mul: 0.62, r: a.r, ang: 7, noen: true, uz: 1, elp: a.alev ? 0.6 : 0.2, ...(a.alev && { el: 'ates', yk: a.yk }) }, a.x, a.z); if (n && a.kan) can(P.max * (has('spin', 'b', 2) ? 0.013 : 0.008) * min(5, n), 'spin', 'b'); if (a.alev) { fx.spark(a.x, 0.3, a.z, '#ff8a3a', 10, a.r * 1.6, 0.3, 1.6, 0.5, 2); if (a.n <= 0 && a.yer) for (let i = 0; i < 5; i++) EL.tutustur(a.x + sin(i * 1.257) * a.r * 0.6, a.z + cos(i * 1.257) * a.r * 0.6, { zorla: 1, nesil: 1, t: 5 }); } if (a.ser && a.n <= 0) for (const e of foes()) if (!e.c.big && !e.c.still && !e.th && hypot(e.x - a.x, e.z - a.z) < a.r) stun(e, 1.4); if (a.yav) for (const e of foes()) if (hypot(e.x - a.x, e.z - a.z) < a.r) e.usu = max(e.usu || 0, 0.6); A.land('arrow', a.x, a.z); }
    else { if (a.n % 3 === 0) fx.quad(4, a.x, a.z, 0.1, a.r, a.r, 0, '#9fe4ff', 1.4); strike({ mul: 0.16, r: a.r, ang: 7, noen: true, uz: 1, el: 'buz', elp: 0.12 }, a.x, a.z); if (a.son && a.n <= 0) { fx.shards(a.x, a.z, a.r * 0.8, 14, '#8fd6ff', 0.8, 1); fx.ring(a.x, a.z, a.r + 1, '#c8f0ff', 0.5); A.play('iceslam', a.x, a.z); strike({ mul: 1.7, r: a.r, ang: 7, noen: true, uz: 1, el: 'buz', elp: 0.6 }, a.x, a.z); } }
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
  const on = P.state === 'block' && sinif() === 'buyucu' ? 1 : P.kal > 0 ? 0.35 + 0.45 * min(1, P.kal / (P.kalM || 1)) : 0; kv += (on - kv) * (1 - Math.exp(-(on ? 18 : 12) * dt)); kure.visible = kv > 0.02; if (kure.visible) { const u = kure.material.uniforms; u.k.value = kv * (on === 1 && P.t < 0.24 ? 1.7 : 1); u.t.value = G.time; kure.position.set(P.x, P.y + 0.95, P.z); kure.scale.setScalar(0.75 + 0.25 * kv); }
}
// Sınıfın saldırı hızı ve yürüyüş etkileri
export const hizK = () => (G.P.ruz > 0 ? 0.76 : 1), yurK = () => (G.P.ruz > 0 ? 1.3 : 1), blokK = () => S().blok, kritK = () => (G.P.goz > 0 ? (has('ult', 'b', 3) ? 35 : 20) : 0);
