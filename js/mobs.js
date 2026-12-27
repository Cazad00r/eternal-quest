// Köylüler, yaratıklar ve boss'lar. Modeller insan/ klasöründeki hazır dosyalardan gelir (tarifleri araclar/yontu içinde);
// taş kristal, gölge yarığı ve talim kuklası burada kurulur.
import { V } from './yer.js';
import { base, limb, make } from './models.js';
import { YENI } from './bolum.js';
import { merge, surface } from './geo.js';
import { sculpted } from './model.js';
import './canli.js';
import { around } from './gear.js';

function makeStone(c1 = '#a45fff', c2 = '#e6d0ff') {
  const r = base(); r.hip = 0; r.still = true; limb(r.body, r.mat, 'stn' + c1, () => surface('r', () => merge([['gem', [0.75], c1, [0, 1.75, 0], [0, 0, 0], [0.75, 2.1, 0.75], 1.65], ['gem', [0.42], c2, [0.1, 1.9, 0.28], [0, 0, 0], [0.5, 2.1, 0.5], 1.9], ['gem', [0.5], c1, [0.68, 0.9, 0.15], [0, 0, -0.45], [0.6, 1.9, 0.6], 1.65], ['gem', [0.46], c1, [-0.66, 0.8, 0.2], [0, 0, 0.5], [0.6, 1.9, 0.6], 1.65], ['gem', [0.36], c2, [0.15, 0.6, 0.72], [0.5, 0, 0], [0.6, 1.9, 0.6], 1.8], ['rock', [0.75, 3, 3], '#5a5466', [0, 0.1, 0], [0, 0, 0], [1.6, 0.6, 1.5]], ['rock', [0.4, 5, 3], '#6a6478', [0.95, 0.1, 0.5]], ['rock', [0.35, 8, 3], '#4f4a5c', [-0.9, 0.1, -0.4]]])), 0, 0, 0); return r;
}
function makeGok() { // akkor çekirdek, çevresinde çatlak bırakan kara kabuk parçaları
  const kabuk = Array.from({ length: 17 }, (_, i) => { const t = 1 - 2 * (i + 0.5) / 17, a = i * 2.39996, q = Math.sqrt(1 - t * t); return ['rock', [0.5 + (i * 5 % 4) * 0.045, i * 3, 1], i % 3 ? '#4d4240' : '#3b3231', [q * Math.cos(a) * 0.86, 1.2 + t * 1.12, q * Math.sin(a) * 0.86], [t * 1.3, -a, 0], [0.85, 1, 1]]; });
  const r = base(); r.hip = 0; r.still = true; limb(r.body, r.mat, 'gok', () => surface('r', () => merge([['ball', [0.93, 20], '#ff6a1c', [0, 1.2, 0], [0, 0, 0], [1.03, 1.28, 1.03], 1.8], ...kabuk, ['rock', [0.5, 7, 1], '#3a3231', [1.15, 0.2, 0.6]], ['rock', [0.42, 2, 1], '#453a38', [-1.2, 0.18, 0.45]], ['rock', [0.34, 5, 1], '#3a3231', [-0.5, 0.15, -1.25]], ['rock', [0.26, 9, 1], '#ff9a40', [0.5, 0.1, 1.3], [0, 0, 0], [1, 0.6, 1], 1.6], ['rock', [0.2, 4, 1], '#ff9a40', [-0.7, 0.08, 1.2], [0, 0, 0], [1, 0.6, 1], 1.6]])), 0, 0, 0); return r;
}
// Kristal kovan: camlaşmış kumdan yükselen kuleler, aralarında kehribar kor
function yuvaMesh() {
  const { cos, sin } = Math, C = ['#7fcfd8', '#bfeeee', '#5fb2c2', '#e0c2dc', '#a8e4e6'], L = [];
  for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 0.35 + (i / 13) * 0.95, s = 0.62 - i * 0.022; L.push(['rock', [s, i * 3 + 1, 1], ['#b9ad8a', '#cfc4a2', '#a59a7a'][i % 3], [cos(a) * r, 0.02 + (1.3 - r) * 0.12, sin(a) * r], [a, i, 0], [1, 0.62, 1]]); }
  for (let i = 0; i < 26; i++) { const t = i / 26, a = i * 2.4, r = 0.16 + t * 0.92, h = 2.35 * (1 - t) ** 0.8 + 0.42 + (i * 7 % 5) * 0.09, w = 0.2 + (i * 5 % 4) * 0.035; L.push(['gem', [w], C[i % 5], [cos(a) * r, h * 0.36, sin(a) * r], [sin(a) * r * 0.5, a, -cos(a) * r * 0.5], [0.8, h * 1.9, 0.8], 0.62]); }
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + 1.2, r = 0.42 + (i % 3) * 0.13; L.push(['gem', [0.13], i % 2 ? '#ffb04a' : '#ff8426', [cos(a) * r, 0.34 + (i % 4) * 0.2, sin(a) * r], [0, a, 0.3], [0.9, 2.1, 0.9], 1.75]); }
  return L;
}
function makeDummy() {
  const r = base(); r.hip = 0; r.still = true; limb(r.body, r.mat, 'dum', () => surface('b', () => merge([['cyl', [0.09, 0.12, 1.2, 9], '#6b4a2f', [0, 0.55, 0]], ['cyl', [0.32, 0.27, 0.78, 18], '#c9a458/f', [0, 1.05, 0]], ['tor', [0.31, 0.04, 20], '#7a4f2a', [0, 1.22, 0], [1.57, 0, 0]], ['tor', [0.29, 0.04, 20], '#7a4f2a', [0, 0.85, 0], [1.57, 0, 0]], ['ball', [0.25, 18], '#cfae6c/c', [0, 1.67, 0]], ['cyl', [0.065, 0.065, 1.35, 9], '#6b4a2f', [0, 1.28, 0], [0, 0, 1.57]], ['cyl', [0.2, 0.2, 0.04, 18], '#c8452f', [0, 1.05, 0.31], [1.571, 0, 0]], ['cyl', [0.12, 0.12, 0.05, 16], '#f4ead2', [0, 1.05, 0.31], [1.571, 0, 0]], ['cyl', [0.05, 0.05, 0.06, 12], '#c8452f', [0, 1.05, 0.31], [1.571, 0, 0]]])), 0, 0, 0); return r;
}
function makeRift() {
  const r = base(); r.hip = 0; r.still = true; limb(r.body, r.mat, 'rift', () => surface('r', () => merge([['tor', [1.05, 0.1, 40], '#3a2f58', [0, 1.55, 0], [0, 0, 0], [0.72, 1.25, 1], 0], ['ball', [0.95, 26], '#5a2fa8', [0, 1.55, 0], [0, 0, 0], [0.72, 1.28, 0.06], 1.7], ['ball', [0.6, 22], '#c9a4ff', [0, 1.55, 0.02], [0, 0, 0], [0.62, 1.4, 0.09], 1.9], ...around(13, (s, k, i) => ['gem', [0.17 + (i % 3) * 0.05], i % 2 ? '#a45fff' : '#4a3a70', [s * 0.86, 1.55 + k * 1.42, 0], [0, 0, Math.atan2(-s, k)], [0.5, 1.9, 0.5], i % 2 ? 1.7 : 0]), ['rock', [0.6, 3, 3], '#453d58', [0, 0.05, 0], [0, 0, 0], [1.8, 0.5, 1.1]], ['rock', [0.3, 7, 3], '#574e6c', [1.0, 0.1, 0.3]], ['rock', [0.28, 4, 3], '#3a3349', [-1.05, 0.1, -0.2]]])), 0, 0, 0); return r;
}
// Dövüş içinde kırılan nesneler: Stormwing'in zinciri ve fenerin ışık aynası (perde.js)
const halka = (n, c) => Array.from({ length: n }, (_, k) => ['tor', [0.36, 0.1, 14], c, [0, 0.5 + k * 0.62, 0], k % 2 ? [0, 0, 0] : [0, 1.571, 0], [0.8, 1.2, 1], 0.8]);
function makeZincir() { const r = base(); r.hip = 0; r.still = true; limb(r.body, r.mat, 'zincirb', () => surface('m', () => merge([['cyl', [0.62, 0.85, 0.5, 12], '#59616c', [0, 0.2, 0]], ...halka(4, '#8b98aa'), ['gem', [0.34], '#9fd8ff', [0, 1.45, 0], [0, 0, 0], [0.8, 1.8, 0.8], 1.9], ...around(5, (s, k, i) => ['cone', [0.1, 0.6, 5], '#6a7484', [s * 0.72, 0.3, k * 0.72], [k * 0.6, 0, -s * 0.6]])])), 0, 0, 0); return r; }
function makeAyna() { const r = base(); r.hip = 0; r.still = true; limb(r.body, r.mat, 'isikayna', () => surface('m', () => merge([['cyl', [0.5, 0.7, 0.4, 14], '#39414f', [0, 0.18, 0]], ['cyl', [0.07, 0.09, 0.8, 8], '#c9963c', [0, 0.7, 0], [0, 0, 0], 1, 0.9], ['tor', [0.72, 0.09, 30], '#c9963c', [0, 1.65, 0], [0, 0, 0], [0.85, 1.15, 1], 0.9], ['ball', [0.68, 22], '#ffe6a8', [0, 1.65, 0], [0, 0, 0], [0.85, 1.15, 0.12], 1.8], ...around(8, (s, k) => ['cone', [0.06, 0.32, 6], '#c9963c', [s * 0.78, 1.65 + k * 0.98, 0], [0, 0, Math.atan2(-s, k)], 1, 0.9])])), 0, 0, 0); return r; }
const Q = { quad: true }, H = { quad: true, hop: true }, X = { crawl: true }, Y = { heavy: true };
// Yaratık türü: [ölçek, yürüyüş biçimi, model]
const TUM = {
  boar: [1.15, Q], wolf: [1.08, Q], frostw: [1.14, Q], alpha: [1.85, Q], stag: [1.45, Q], kangal: [1, Q],
  crab: [1.25, X], spider: [1.12, X], queen: [2.15, X], toad: [1.15, H], king: [3, H], leech: [1.28, { slug: true }], bat: [1.35, { wing: true }], wisp: [1, { fly: 0.08 }],
  scout: [0.9, {}], guard: [0.96, {}], shaman: [0.93, {}], chief: [1.55, {}], skel: [1, {}], skelm: [1.05, {}], bandit: [1, {}], archer: [1, {}], drowned: [1.04, {}], witch: [1.02, {}], shadow: [1.06, {}], imp: [0.96, {}],
  shroom: [1.35, {}], golem: [1.28, Y], iceg: [1.3, Y], warden: [2.15, Y], root: [0.88, Y], boss: [1.02, Y], lord: [1.75, {}], echo: [1.35, {}], cehennem: [1.9, Y],
  sazpusu: [1.35, Q], fenerci: [1.3, H], cancrab: [1.35, X], karga: [1.25, { wing: true }], tuzheykel: [1.04, {}], korsan: [1.03, {}], cantas: [1.75, {}], leviathan: [3.3, { yilan: true }], camyuru: [2.08, Y],
  camkarinca: [1.12, {}], aynapence: [1.22, {}], zincirmaymun: [1.18, {}], yildirimkeci: [1.12, {}], boszirh: [1.12, {}], zirhkol: [1.12, {}], zirhbas: [1.12, {}], bulutvatoz: [1, {}],
};
// Her haritanın yalnız kendi yaratıkları iner ve bellekte durur
const KITA = ['sazpusu', 'fenerci', 'cancrab', 'karga', 'tuzheykel', 'korsan', 'leviathan', 'camyuru', 'camkarinca', 'aynapence', 'zincirmaymun', 'yildirimkeci', 'boszirh', 'zirhkol', 'zirhbas', 'bulutvatoz', 'leech', 'wisp', 'golem', 'drowned', 'wolf', 'kangal'], YENI16 = KITA.slice(0, 16), LIST = {};
for (const k in TUM) if (V ? KITA.includes(k) : !YENI16.includes(k)) LIST[k] = TUM[k];
const makeYuva = () => { const r = base(); r.hip = 0; r.still = true; limb(r.body, r.mat, 'camyuva', () => surface('r', () => merge(yuvaMesh())), 0, 0, 0); return r; }; // Cam Karıncaların kovanı
export const MAKE = { stone: makeStone, ...(V ? { camyuva: makeYuva } : null), goktas: makeGok, rift: makeRift, dummy: makeDummy };
for (const k in LIST) MAKE[k] = () => sculpted(base(), k, LIST[k][0], LIST[k][1]);
// Havanın yaratıkları: var olan modellerin başka boyda ve renkte akrabaları
const AKRABA = { karkurt: ['frostw', 1.32, [1.5, 1.52, 1.56]], yagmurcu: ['toad', 1.28, [0.75, 1.4, 1.95]], firtina: ['wisp', 1.4, [1.7, 1.35, 0.6]], kardev: ['iceg', 2.5, [1.45, 1.5, 1.55]] };
for (const k in YENI) AKRABA[k] = [YENI[k][0], YENI[k][2], YENI[k][3]];
for (const k in AKRABA) if (LIST[AKRABA[k][0]]) MAKE[k] = () => { const [m, sc, c] = AKRABA[k], r = sculpted(base(), m, sc, LIST[m][1]); r.mmat.color.setRGB(...c); return r; };
export const FOLK = V ? ['corvin', 'maeve', 'isolde', 'otto', 'greta', 'hugo', 'nell'] : ['elara', 'borin', 'mira', 'can', 'ada', 'sarp', 'deniz', 'seyis', 'silahci', 'zirhci', 'efsuncu'];
export const makeNpc = (k) => sculpted(base(), k);
if (V) {
  MAKE.zincirb = makeZincir; MAKE.isikayna = makeAyna;
  // Kraliçe Isolde, köydeki modeliyle dövüşür; vuruşları ortak insan hareketlerinden gelir
  MAKE.isoldek = () => { const r = sculpted(base(), 'isolde', 1.62), d = r.canli.D; d.al = { kukre: 'kizgin', yere: 'olum3', olum: 'olum1', olum2: 'olum2', ...d.al, gard: 'gard_buyu' }; d.h.vur ??= { stab: [['durt2', 0.18, 0.27, 1]], lunge: [['ziplama', 0.3, 0.55, 1]], slam: [['yarma2', 0.38, 0.51, 1]], sweep: [['savur2', 0.1, 0.3, 1], ['don2', 0.36, 0.49, 1]], shoot: [['buyu_at', 0.1, 0.3, 1]], cast: [['buyu_cagir', 0.4, 0.7, 1]], x: [['savur2', 0.1, 0.3, 1]] }; r.mmat.color.setRGB(1.25, 1.12, 0.92); return r; };
}
export const FILES = [...FOLK, ...Object.keys(LIST)];
