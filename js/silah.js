// Silah türleri: her silahın kendi vuruş dizisi, ağır vuruşu, bitirişi, duruşu ve taşıma biçimi vardır.
// Vuruş alanları: dur süre, hit vuruş anı, mul hasar çarpanı, r erim, ang yay açısı, dir iz yönü, push iter, fin dizi bitirişi,
// adim öne atılma hızı, dal düz çizgide vurur [boy, en], tur kendi çevresinde döner, atis mermi atar, p duruşlar (a gerilme, b vuruş, c savrulma)
import * as T from '../vendor/three.module.min.js';
import { ITEMS } from './data.js';
import { merge } from './geo.js';
import { propMat } from './models.js';
import { BOWTIP } from './silahlik.js';
// blok: blok duruşu; yazılmayan silahlar kalkanın arkasına saklanır

export const tipOf = (id) => ITEMS[id]?.w || 'kilic';
const { min, max, PI } = Math;

const GARD = { armR: [-0.75, -0.25, -0.2], foreR: [-0.75], weapon: [0.95], armL: [-0.8, -0.35, 0.15], foreL: [-0.75], torso: [0.16, 0.2] };
// ---------- Kılıç: dört vuruş, hızlı bağlanır. Diziyi kesmeden sürdürdükçe akış hızlanır ----------
const K = [
  { a: { armR: [-1.65, -1.75], foreR: [-1.1], torso: [0.06, -0.8], weapon: [1.2], armL: [-0.7, 0.4, 0.5] }, b: { armR: [-1.45, 0.75], foreR: [-0.05], torso: [0.2, 0.6], weapon: [1.5], armL: [0.1, 0, 0.6] }, c: { armR: [-1.15, 1.45], foreR: [-0.35], torso: [0.16, 0.85], weapon: [1.7], armL: [0.25, 0, 0.55] } },
  { a: { armR: [-1.35, 1.5], foreR: [-0.9], torso: [0.1, 0.85], weapon: [1.3], armL: [0.2, 0, 0.5] }, b: { armR: [-1.6, -0.7], foreR: [-0.05], torso: [0.12, -0.55], weapon: [1.5], armL: [-0.6, 0.2, 0.5] }, c: { armR: [-1.75, -1.5], foreR: [-0.3], torso: [0.04, -0.8], weapon: [1.6], armL: [-0.8, 0.3, 0.5] } },
  { a: { armR: [-1.1, -1.9], foreR: [-0.8], torso: [0.25, -1], weapon: [1.2], armL: [-0.9, 0.5, 0.4] }, b: { armR: [-1.7, 0.7], foreR: [0], torso: [0.1, 0.7], weapon: [1.5], armL: [0.3, 0, 0.8] }, c: { armR: [-2.1, 1.4], foreR: [-0.3], torso: [-0.05, 1], weapon: [1.7], armL: [0.35, 0, 0.7] } },
  { a: { armR: [-3.05, -0.3], foreR: [-0.9], torso: [-0.32, -0.4], weapon: [0.9], armL: [-1.6, 0.2, 0.3], head: [0.15] }, b: { armR: [-1.2, 0.15], foreR: [-0.05], torso: [0.48, 0.3], weapon: [1.42], armL: [0.3, 0, 0.6], head: [-0.3] }, c: { armR: [-0.82, 0.3], foreR: [-0.18], torso: [0.56, 0.4], weapon: [0.98], armL: [0.4, 0, 0.6], head: [-0.38] } },
];
export const SWING = K;
// İki elle kavranan ağır iniş: sol el de sapı tutar
const iki = (p) => ({ a: { ...p.a, armL: [-2.7, -0.25], foreL: [-0.5] }, b: { ...p.b, armL: [-1, -0.3], foreL: [-0.3] }, c: { ...p.c, armL: [-0.4, -0.4] } });
const K_AGIR = iki(K[3]);
// ---------- Balta: üç geniş ve ağır savuruş, ağır vuruşta savaşçı bir tam tur döner ----------
const B = [
  { a: { armR: [-1.95, -1.85], foreR: [-0.95], torso: [0.0, -1.05], weapon: [1.1], armL: [-1.25, -0.8], foreL: [-0.7] }, b: { armR: [-1.35, 0.85], foreR: [-0.06], torso: [0.32, 0.8], weapon: [1.5], armL: [-0.75, -0.1, 0.25], foreL: [-0.5] }, c: { armR: [-0.95, 1.5], foreR: [-0.25], torso: [0.36, 1.1], weapon: [1.62], armL: [0.2, 0, 0.5] } },
  { a: { armR: [-1.5, 1.6], foreR: [-0.8], torso: [0.18, 1.1], weapon: [1.25], armL: [-0.4, -0.3, 0.4] }, b: { armR: [-1.45, -0.75], foreR: [-0.05], torso: [0.24, -0.7], weapon: [1.5], armL: [-0.7, 0.2, 0.5] }, c: { armR: [-1.75, -1.65], foreR: [-0.3], torso: [0.08, -1.05], weapon: [1.6], armL: [-0.9, 0.3, 0.5] } },
  { a: { armR: [-3.05, -0.25], foreR: [-1.15], torso: [-0.42, -0.3], weapon: [0.75], armL: [-2.75, -0.2], foreL: [-0.7], head: [0.2] }, b: { armR: [-1.05, 0.12], foreR: [-0.04], torso: [0.68, 0.18], weapon: [1.4], armL: [-0.95, -0.35], foreL: [-0.2], head: [-0.4] }, c: { armR: [-0.72, 0.2], foreR: [-0.14], torso: [0.78, 0.22], weapon: [1.1], armL: [-0.6, -0.4], head: [-0.45] } },
];
const B_TUR = { a: { armR: [-1.5, -1.7], foreR: [-0.7], torso: [0.12, -0.95], weapon: [1.3], armL: [-1.3, -0.7], foreL: [-0.6] }, b: { armR: [-1.45, -0.55], foreR: [-0.04], torso: [0.24, 0], weapon: [1.52], armL: [-1.3, 0.2], foreL: [-0.3] }, c: { armR: [-1.4, -0.45], foreR: [-0.06], torso: [0.3, 0.2], weapon: [1.55], armL: [-1.1, 0.4], foreL: [-0.3] } };
// ---------- Topuz: yukarıdan inen üç darbe, her biri zırhı ezer ----------
const M = [
  { a: { armR: [-2.65, -0.85], foreR: [-1.05], torso: [-0.1, -0.6], weapon: [0.85], armL: [-0.6, 0.2, 0.4] }, b: { armR: [-1.02, 0.45], foreR: [-0.08], torso: [0.42, 0.5], weapon: [1.38], armL: [0.15, 0, 0.55] }, c: { armR: [-0.62, 0.75], foreR: [-0.2], torso: [0.48, 0.66], weapon: [1.2], armL: [0.25, 0, 0.55] } },
  { a: { armR: [-2.5, 1.05], foreR: [-1.15], torso: [-0.05, 0.7], weapon: [0.85], armL: [0.1, 0, 0.5] }, b: { armR: [-1.12, -0.45], foreR: [-0.08], torso: [0.42, -0.42], weapon: [1.4], armL: [-0.55, 0.2, 0.5] }, c: { armR: [-0.72, -0.85], foreR: [-0.2], torso: [0.46, -0.62], weapon: [1.25], armL: [-0.7, 0.3, 0.5] } },
  { a: { armR: [-3.1, -0.1], foreR: [-1.1], torso: [-0.42, -0.15], weapon: [0.7], armL: [-2.8, -0.15], foreL: [-0.7], head: [0.2] }, b: { armR: [-0.98, 0.1], foreR: [-0.04], torso: [0.78, 0.12], weapon: [1.42], armL: [-0.9, -0.3], foreL: [-0.2], head: [-0.45] }, c: { armR: [-0.66, 0.14], foreR: [-0.1], torso: [0.84, 0.14], weapon: [1.2], armL: [-0.55, -0.35], head: [-0.5] } },
];
// ---------- Mızrak: üç dürtüş ve çevreyi açan bir çember. weapon[1], kolun ve gövdenin dönüşünü geri alır ki uç hep ileriye baksın ----------
const dur = (tx, ty, ax, ay, az, fx, up = 0) => ({ armR: [ax, ay, az], foreR: [fx], torso: [tx, ty], weapon: [-(tx + ax + fx) - up, -(ty + ay)] });
const Z_GARD = { ...GARD, ...dur(0.18, -0.35, -0.15, 0.05, -0.34, -1.2, 0.12), armL: [-0.95, -0.1, 0.1], foreL: [-0.8] };
const Z = [
  { a: { ...dur(0.05, -0.75, 0.5, -0.3, -0.28, -1.75), armL: [-1.1, 0.25, 0.1], foreL: [-0.6] }, b: { ...dur(0.34, 0.5, -1.42, 0.2, -0.05, -0.06), armL: [-0.1, 0, 0.6] }, c: { ...dur(0.36, 0.55, -1.4, 0.22, -0.05, -0.14), armL: [0, 0, 0.6] } },
  { a: { ...dur(0.16, -0.65, 0.4, -0.35, -0.3, -1.85, -0.1), armL: [-0.9, 0.2, 0.2], foreL: [-0.8] }, b: { ...dur(0.24, 0.55, -1.72, 0.15, -0.05, -0.05, 0.22), armL: [0, 0, 0.6] }, c: { ...dur(0.26, 0.6, -1.66, 0.18, -0.05, -0.16, 0.2), armL: [0.1, 0, 0.6] } },
  { a: { ...dur(0.12, -0.95, 0.62, -0.25, -0.3, -1.7), armL: [-1.3, 0.35, 0.1], foreL: [-0.4] }, b: { ...dur(0.56, 0.62, -1.38, 0.2, -0.05, -0.04, -0.12), armL: [0.35, 0, 0.6] }, c: { ...dur(0.58, 0.66, -1.32, 0.2, -0.05, -0.12, -0.12), armL: [0.4, 0, 0.6] } },
];
const Z_TUR = { a: { armR: [-1.5, -1.7], foreR: [-0.6], torso: [0.1, -0.9], weapon: [1.35], armL: [-1.2, 0.5], foreL: [-0.5] }, b: { armR: [-1.5, -0.4], foreR: [-0.03], torso: [0.2, 0.05], weapon: [1.53], armL: [0.1, 0, 0.8] }, c: { armR: [-1.45, -0.3], foreR: [-0.05], torso: [0.24, 0.2], weapon: [1.55], armL: [0.1, 0, 0.7] } };
const Z_DAL = { a: { ...dur(0.22, -1.05, 0.72, -0.2, -0.3, -1.75), armL: [-1.45, 0.4, 0.1], foreL: [-0.2] }, b: { ...dur(0.62, 0.7, -1.45, 0.2, -0.05, -0.03, -0.1), armL: [0.5, 0, 0.5] }, c: { ...dur(0.62, 0.7, -1.4, 0.2, -0.05, -0.08, -0.1), armL: [0.5, 0, 0.5] } };
// ---------- Çift hançer: iki elle beş hızlı kesik, sonunda düşmanın içinden geçen çapraz ----------
const H_GARD = { armR: [-0.7, -0.3, -0.25], foreR: [-1.35], weapon: [1.15, -0.2], armL: [-0.75, 0.3, 0.25], foreL: [-1.35], off: [1.15, 0.2], torso: [0.28, 0.12] };
const H = [
  { a: { armR: [-1.5, -1.35], foreR: [-1.35], torso: [0.22, -0.55], weapon: [1.25] }, b: { armR: [-1.42, 0.62], foreR: [-0.15], torso: [0.32, 0.45], weapon: [1.5] }, c: { armR: [-1.2, 1.15], foreR: [-0.5], torso: [0.3, 0.6], weapon: [1.6] } },
  { a: { armL: [-1.5, 1.35], foreL: [-1.35], torso: [0.24, 0.6], off: [1.25] }, b: { armL: [-1.42, -0.62], foreL: [-0.15], torso: [0.34, -0.45], off: [1.5] }, c: { armL: [-1.2, -1.15], foreL: [-0.5], torso: [0.3, -0.6], off: [1.6] } },
  { a: { ...dur(0.2, -0.55, 0.3, -0.2, -0.2, -1.85) }, b: { ...dur(0.44, 0.55, -1.45, 0.12, -0.05, -0.05) }, c: { ...dur(0.42, 0.55, -1.4, 0.14, -0.05, -0.2) } },
  { a: { armR: [-1.6, -1.3], foreR: [-1], armL: [-1.6, 1.3], foreL: [-1], torso: [0.08], weapon: [1.3], off: [1.3] }, b: { armR: [-1.35, 0.55], foreR: [-0.1], armL: [-1.35, -0.55], foreL: [-0.1], torso: [0.42], weapon: [1.5], off: [1.5] }, c: { armR: [-1.1, 0.95], foreR: [-0.3], armL: [-1.1, -0.95], foreL: [-0.3], torso: [0.46], weapon: [1.6], off: [1.6] } },
  { a: { armR: [-2.9, -0.45], foreR: [-0.9], armL: [-2.9, 0.45], foreL: [-0.9], torso: [-0.3], weapon: [0.9], off: [0.9], head: [0.15] }, b: { armR: [-1.05, 0.45], foreR: [-0.05], armL: [-1.05, -0.45], foreL: [-0.05], torso: [0.66], weapon: [1.45], off: [1.45], head: [-0.35] }, c: { armR: [-0.6, -0.5, -0.3], foreR: [-0.3], armL: [-0.6, 0.5, 0.3], foreL: [-0.3], torso: [0.6], weapon: [1.7], off: [1.7], head: [-0.35] } },
];
// ---------- Yay: sol el tutar, sağ el kirişi çeneye çeker ----------
const Y_GARD = { armL: [-0.85, 0.35, 0.1], foreL: [-0.45], off: [-0.1], armR: [-0.7, 0.1, -0.2], foreR: [-1.15], weapon: [0], torso: [0.08, -0.35], shield: [0, 0, 0] };
const ger = (tx, ty, y = 0.72, lift = 0) => ({ armL: [-1.52 - lift, y, 0], foreL: [-0.04], off: [0], armR: [-0.55 - lift, -0.4, -1.5], foreR: [-2.55], torso: [tx, ty], weapon: [0], head: [0, 0.6] });
const bir = (tx, ty, y = 0.72, lift = 0) => ({ armL: [-1.5 - lift, y - 0.04, 0.02], foreL: [-0.06], off: [0.1], armR: [-0.42, -0.8, -1.5], foreR: [-2.05], torso: [tx, ty - 0.05], weapon: [0], head: [0, 0.6] });
const Y = [0, 1, 2, 3].map((i) => { const tx = [0.02, 0.05, 0.12, -0.08][i], ty = [-0.76, -0.72, -0.8, -0.86][i], q = i === 3 ? 0.06 : 0; return { a: ger(tx, ty, -ty - 0.04, q), b: bir(tx, ty, -ty - 0.04, q), c: bir(tx + 0.03, ty + 0.06, -ty - 0.08, q) }; });
// ---------- Asa: ucu hedefe uzatılır, bitirişte dibi yere vurulur ----------
const A_GARD = { armR: [-0.85, -0.1, -0.28], foreR: [-0.85], weapon: [0.32], armL: [-0.95, -0.15, 0.2], foreL: [-0.95], torso: [0.12, -0.12] };
const A = [
  { a: { armR: [-2.1, -0.75], foreR: [-1.15], torso: [-0.04, -0.45], weapon: [1.7], armL: [-1.1, 0.15, 0.2], foreL: [-0.6] }, b: { armR: [-1.42, 0.12], foreR: [-0.12], torso: [0.24, 0.34], weapon: [1.02], armL: [-0.5, 0.1, 0.5] }, c: { armR: [-1.36, 0.16], foreR: [-0.2], torso: [0.24, 0.36], weapon: [1.05], armL: [-0.4, 0.1, 0.5] } },
  { a: { armR: [-1.6, 1.15], foreR: [-1.2], torso: [0.02, 0.6], weapon: [1.5], armL: [-0.5, 0, 0.5] }, b: { armR: [-1.46, -0.3], foreR: [-0.12], torso: [0.22, -0.22], weapon: [1.08], armL: [-0.9, 0.2, 0.4] }, c: { armR: [-1.42, -0.36], foreR: [-0.2], torso: [0.2, -0.28], weapon: [1.1], armL: [-0.9, 0.2, 0.4] } },
  { a: { armR: [-0.7, -0.4, -0.3], foreR: [-1.3], torso: [0.02, -0.7], weapon: [0.42], armL: [-1.0, 0.6, 0.1], foreL: [-1.7] }, b: { armR: [-0.6, -0.5, -0.35], foreR: [-1.2], torso: [0.26, 0.5], weapon: [0.05], armL: [-1.55, -0.35], foreL: [-0.08] }, c: { armR: [-0.6, -0.5, -0.35], foreR: [-1.2], torso: [0.28, 0.52], weapon: [0.05], armL: [-1.5, -0.35], foreL: [-0.15] } },
  { a: { armR: [-2.75, 0.05], foreR: [-0.35], torso: [-0.3, -0.1], weapon: [1.75], armL: [-2.6, -0.1], foreL: [-0.4], head: [0.25] }, b: { armR: [-1.0, 0.12], foreR: [-0.55], torso: [0.42, 0.12], weapon: [-0.46], armL: [-1.25, 0.1, 0.3], foreL: [-0.25], head: [-0.3] }, c: { armR: [-0.95, 0.12], foreR: [-0.62], torso: [0.4, 0.12], weapon: [-0.4], armL: [-1.15, 0.12, 0.35], foreL: [-0.3], head: [-0.28] } },
];

export const TIP = {
  kilic: { ad: 'Kılıç', yazi: 'Hızlı bağlanır. Diziyi kesmeden sürdürürsen her tur daha da hızlanır.', fin: 'Ağır iniş', ic: 'sword', erim: 2.4, gard: GARD, iz: [0.25, 1.2], isik: [0.14, 1.34], ton: 1, akis: 1,
    dizi: [{ dur: 0.36, hit: 0.125, mul: 1, r: 2.4, ang: 2.7, dir: 1, p: K[0] }, { dur: 0.34, hit: 0.115, mul: 1.05, r: 2.4, ang: 2.7, dir: -1, p: K[1] }, { dur: 0.4, hit: 0.145, mul: 1.2, r: 2.6, ang: 4.2, dir: 1, push: 1, p: K[2] }, { dur: 0.56, hit: 0.225, mul: 1.9, r: 2.8, ang: 3.1, dir: 1, fin: true, p: K[3] }],
    agir: { dur: 0.86, hit: 0.44, mul: 2.7, r: 2.9, ang: 2.6, dir: 1, heavy: true, p: K_AGIR } },
  balta: { ad: 'Balta', yazi: 'Ağır ve geniş savurur, kalabalığı biçer. Bitirişi yeri yarar.', fin: 'Yer yaran', ic: 'axe', erim: 2.6, gard: { ...GARD, weapon: [0.6], foreR: [-0.95] }, iz: [0.45, 0.98], isik: [0.42, 1.0], ton: 0.8,
    dizi: [{ dur: 0.56, hit: 0.23, mul: 1.5, r: 2.75, ang: 3.7, dir: 1, push: 1, p: B[0] }, { dur: 0.56, hit: 0.22, mul: 1.6, r: 2.75, ang: 3.7, dir: -1, push: 1, p: B[1] }, { dur: 0.84, hit: 0.38, mul: 2.85, r: 2.9, ang: 2.7, dir: 1, fin: true, yar: 1, p: B[2] }],
    agir: { dur: 1.0, hit: 0.46, mul: 2.9, r: 3.1, ang: 7, dir: 1, heavy: true, tur: 1, p: B_TUR } },
  topuz: { ad: 'Topuz', yazi: 'Zırhı kırar: her darbe düşmanın savunmasını çatlatır, blok tutmaz. Bitirişi yeri titretir.', fin: 'Yer titreten', ic: 'mace', erim: 2.3, gard: { ...GARD, weapon: [0.7], foreR: [-0.95] }, iz: [0.45, 0.92], isik: [0.5, 1.0], ton: 0.74, kir: 1,
    dizi: [{ dur: 0.5, hit: 0.2, mul: 1.25, r: 2.35, ang: 2.2, dir: 1, kir: 1, p: M[0] }, { dur: 0.5, hit: 0.2, mul: 1.35, r: 2.35, ang: 2.2, dir: -1, kir: 1, p: M[1] }, { dur: 0.8, hit: 0.37, mul: 2.5, r: 2.5, ang: 2.4, dir: 1, fin: true, kir: 2, sars: 3.1, p: M[2] }],
    agir: { dur: 0.95, hit: 0.5, mul: 2.8, r: 2.7, ang: 2.4, dir: 1, heavy: true, kir: 2, p: iki(M[2]) } },
  mizrak: { ad: 'Mızrak', yazi: 'Uzaktan dürter, sıradakileri birden deler. Bitirişi çevrende bir çember açar.', fin: 'Rüzgâr çemberi', ic: 'spear', erim: 3.4, gard: Z_GARD, blok: { ...dur(0.2, 0.3, -0.2, -0.1, -0.4, -1.25, 0.1) }, tas: 1, iz: [0.7, 1.3], isik: [0.92, 1.42], ton: 1.1,
    dizi: [{ dur: 0.42, hit: 0.16, mul: 1.1, r: 3.6, ang: 0.8, dir: 1, sap: 1, dal: [3.7, 1.1], p: Z[0] }, { dur: 0.4, hit: 0.15, mul: 1.15, r: 3.6, ang: 0.8, dir: 1, sap: 1, dal: [3.7, 1.1], p: Z[1] }, { dur: 0.46, hit: 0.18, mul: 1.4, r: 3.9, ang: 0.8, dir: 1, sap: 1, push: 1, dal: [4.1, 1.2], adim: 6.5, p: Z[2] }, { dur: 0.7, hit: 0.3, mul: 1.8, r: 3.5, ang: 7, dir: 1, fin: true, tur: 1, p: Z_TUR }],
    agir: { dur: 0.82, hit: 0.4, mul: 2.7, r: 5, ang: 0.6, dir: 1, heavy: true, sap: 1, dal: [5.2, 1.4], adim: 9, p: Z_DAL } },
  hancer: { ad: 'Çift Hançer', yazi: 'Beş hızlı kesik. Arkadan vurursan daha derin keser, bitirişi düşmanın içinden geçer.', fin: 'Çapraz geçiş', ic: 'daggers', erim: 1.9, gard: H_GARD, blok: { torso: [0.26, 0.05], head: [-0.15, 0], armR: [-1.5, 0.5, 0], foreR: [-0.85], weapon: [1.15, 0.5, 0], armL: [-1.62, -0.5, 0], foreL: [-0.85], off: [1.15, -0.5, 0] }, sirt: 1, iz: [0.12, 0.5], isik: [0.09, 0.56], ton: 1.25, arka: 1.4, crit: 8, kacis: 0.55,
    dizi: [{ dur: 0.25, hit: 0.09, mul: 0.62, r: 2.05, ang: 2.3, dir: 1, p: H[0] }, { dur: 0.25, hit: 0.09, mul: 0.62, r: 2.05, ang: 2.3, dir: -1, p: H[1], sol: 1 }, { dur: 0.26, hit: 0.095, mul: 0.7, r: 2.3, ang: 1.5, dir: 1, sap: 1, p: H[2] }, { dur: 0.32, hit: 0.12, mul: 0.95, r: 2.1, ang: 2.7, dir: 1, iki: 1, p: H[3] }, { dur: 0.52, hit: 0.2, mul: 1.6, r: 2.4, ang: 3.2, dir: 1, fin: true, iki: 1, gec: 1, adim: 8, p: H[4] }],
    agir: { dur: 0.6, hit: 0.25, mul: 2.15, r: 3.8, ang: 1.0, dir: 1, heavy: true, iki: 1, gec: 1, dal: [4.2, 1.6], adim: 15, p: H[4] } },
  yay: { ad: 'Yay', yazi: 'Uzaktan vurur, yürürken de atar. Bitirişi sıradakileri delip geçer.', fin: 'Delici ok', ic: 'bow', erim: 10.5, uzak: 1, gard: Y_GARD, blok: { torso: [0.22, -0.2], head: [-0.12, 0.15], armL: [-1.3, -0.45], foreL: [-0.55], off: [0.3, 1.15, 0], armR: [-1.2, 0.25], foreR: [-1.1], weapon: [0] }, iz: null, isik: [-0.6, 0.6], ton: 1,
    dizi: [{ dur: 0.5, hit: 0.27, mul: 0.95, r: 11, ang: 0.4, atis: 'ok', p: Y[0] }, { dur: 0.46, hit: 0.24, mul: 0.95, r: 11, ang: 0.4, atis: 'ok', p: Y[1] }, { dur: 0.52, hit: 0.28, mul: 0.62, r: 11, ang: 0.4, atis: 'ok', cok: 2, p: Y[2] }, { dur: 0.72, hit: 0.42, mul: 1.75, r: 12.5, ang: 0.4, atis: 'ok', fin: true, del: 9, p: Y[3] }],
    agir: { dur: 1.02, hit: 0.72, mul: 2.7, r: 14, ang: 0.4, atis: 'ok', heavy: true, del: 9, p: Y[3] } },
  asa: { ad: 'Asa', yazi: 'Büyü küreleri atar. Bitirişi patlar ve çevredekileri de yakar.', fin: 'Büyük küre', ic: 'staff', erim: 9.5, uzak: 1, gard: A_GARD, blok: { torso: [0.14, 0.12], head: [-0.12, -0.1], armR: [-1.4, 0.05], foreR: [-0.35], weapon: [0.25, 0, 0.12], armL: [-1.25, -0.35], foreL: [-0.6] }, tas: 1, iz: null, isik: [0.52, 0.98], ton: 1,
    dizi: [{ dur: 0.5, hit: 0.24, mul: 0.92, r: 10, ang: 0.4, atis: 'kure', p: A[0] }, { dur: 0.48, hit: 0.23, mul: 0.92, r: 10, ang: 0.4, atis: 'kure', p: A[1] }, { dur: 0.54, hit: 0.27, mul: 0.6, r: 10, ang: 0.4, atis: 'kure', cok: 2, p: A[2] }, { dur: 0.76, hit: 0.4, mul: 1.6, r: 10, ang: 0.4, atis: 'kure', fin: true, pat: 2.4, p: A[3] }],
    agir: { dur: 1.0, hit: 0.62, mul: 2.35, r: 11, ang: 0.4, atis: 'kure', heavy: true, pat: 2.8, p: A[3] } },
};
export const tip = (id) => TIP[tipOf(id)];

// Dinlenirken ve yürürken taşıma: mızrak ve asa dik tutulur, dibi yere yakın gider; yay sol elde sarkar
export function tasi(W, p, w, m, rn) {
  if (W.tas) { const c = Math.sin(w), q = W === TIP.asa ? 1 : 0.9; p.armR = [-0.5 + c * 0.1 * m + rn * 0.15, 0.08, -0.32]; p.foreR = [-1.05 - Math.abs(c) * 0.1 * m]; p.weapon = [-1.5 * q - rn * 0.35 - p.armR[0] - p.foreR[0] - p.torso[0], 0, 0]; }
  else if (W === TIP.yay) { p.off = [0.35 - p.armL[0] - p.foreL[0] - p.torso[0] - 0.9, 0.12, -0.25]; p.weapon = [0]; }
  else if (W === TIP.hancer) { p.off = [p.weapon[0] + p.armR[0] + p.foreR[0] - p.armL[0] - p.foreL[0], -(p.weapon[1] || 0)]; }
}

// ---------- Kiriş ve gerili ok ----------
const ip = new T.CylinderGeometry(0.0038, 0.0038, 1, 5, 1).translate(0, 0.5, 0), okG = merge([['cyl', [0.0085, 0.0085, 0.84, 6], '#a9855a', [0, 0, 0], [1.571, 0, 0]], ['cone', [0.021, 0.07, 6], '#c9d2dc', [0, 0, 0.45], [1.571, 0, 0], 1, 1], ...[0, 1, 2].map((i) => ['box', [0.006, 0.045, 0.1], '#c8452f', [Math.sin(i * 2.09) * 0.018, Math.cos(i * 2.09) * 0.018, -0.36], [0, 0, -i * 2.09]])]);
const up = new T.Vector3(0, 1, 0), ileri = new T.Vector3(0, 0, 1), d = new T.Vector3(), n = new T.Vector3(); let grp, L, ok;
// g: 0 gevşek, 1 tam gerili; var: ok kirişte mi
const el = new T.Vector3();
export function kiris(r, id, g, var_) {
  const yay = r && tipOf(id) === 'yay' && BOWTIP[id]; if (!grp) { if (!yay) return; const m = new T.MeshLambertMaterial({ color: '#f2ead2' }); grp = new T.Group(); L = [0, 1].map(() => new T.Mesh(ip, m)); ok = new T.Mesh(okG, propMat); grp.add(...L, ok); }
  if (!yay) { if (grp.parent) grp.parent.remove(grp); return; } if (grp.parent !== r.off) r.off.add(grp); n.set(0, yay[0][1] + 0.46 * g, 0);
  // Gerilen kiriş sağ elin gerçekten durduğu yere gelir
  if (g > 0) { r.root.updateMatrixWorld(); r.weapon.getWorldPosition(el); r.off.worldToLocal(el); el.set(max(-0.14, min(0.14, el.x)), max(0.2, min(0.8, el.y)), max(-0.16, min(0.16, el.z))); n.lerp(el, g); }
  for (let i = 0; i < 2; i++) { const e = yay[i]; d.set(0, e[1] - n.y, e[2]); const l = d.length(); L[i].position.copy(n); L[i].quaternion.setFromUnitVectors(up, d.divideScalar(l)); L[i].scale.set(1, l, 1); }
  ok.visible = !!var_; if (var_) { d.copy(n).negate(); d.x += 0.02; d.normalize(); ok.quaternion.setFromUnitVectors(ileri, d); ok.position.copy(n).addScaledVector(d, 0.42); }
}
export const germe = (a, t) => { const h = a.hit; return t < h * 0.2 ? 0 : t < h ? min(1, (t - h * 0.2) / (h * 0.62)) : max(0, 1 - (t - h) / 0.045); };
