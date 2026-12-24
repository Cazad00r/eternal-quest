// Kendi evin: köyün batı kenarındaki ev. Satın alınınca kapısı açılır; içeri girince çatı ve ön duvar kalkar.
// Duvarda yendiğin bossların ödülleri, askıda topladığın silahlar durur; ocak başında dinlenince bir süre daha çok deneyim kazanılır.
import { V } from './yer.js';
import * as T from '../vendor/three.module.min.js';
import * as A from './audio.js';
import * as D from './data.js';
import * as UI from './ui.js';
import * as AS from './asci.js';
import { G, heal, restat, save } from './game.js';
import { Buf, merge } from './geo.js';
import { itemBuf } from './gear.js';
import { propMat, icMat, charMat } from './models.js';
import { EV as C, H, engel } from './world.js';
import { on as serbest } from './kamera.js';

const { abs, min, max, sin, cos, hypot, round, PI } = Math, [CX, CZ, HW, HD, Y0] = C;
// [ad, altın, seviye, deneyim yüzdesi, dakika, ne getirir]
export const BAS = [
  ['Taş Ocaklı Ev', 1500, 8, 10, 10, 'Ocak, yatak, dört silah askısı ve boss duvarı'],
  ['Avcının Evi', 6000, 18, 15, 15, 'Dört askı daha, kitaplık, sandık, kürk ve avize'],
  ['Efsanenin Evi', 16000, 30, 20, 20, 'Zırh köşesi, sancaklar, dövme avize ve çiçekli bahçe'],
];
const E = () => (G.S.ev ??= { s: 0, d: 0, w: [] });
export const basamak = () => E().s, icerde = (x = G.P.x, z = G.P.z) => abs(x - CX) < HW - 0.05 && z - CZ > -HD && z - CZ < HD - 0.1;
export const SONRA = () => BAS[E().s];
export const sure = () => (E().d > 0 ? E().d : 0), oran = () => BAS[max(0, E().s - 1)][3];

// ---------- Yapı ----------
const WD = '#5f3f26', WL = '#a57c4c', WO = '#8b6239', PL = '#f0dfba', ST = '#8f97a1', ST2 = '#747d88', IR = '#4b535e', AL = '#d9a441', R1 = '#7a3a2c', R2 = '#96503a', H0 = 3.05;
const FIRE = [0, -HD + 0.75];
const pencere = (x, y, z, a, w = 1.1, h = 1) => { const c = cos(a), s = sin(a), p = (u, v, t) => [x + u * c + t * s, y + v, z - u * s + t * c], r = [0, a, 0]; return [['box', [w, h, 0.25], '#c98a38', p(0, 0, 0), r, 1, 2], ...[-1, 1].map((k) => ['box', [0.12, h + 0.16, 0.34], WD, p(k * (w / 2 + 0.04), 0, 0), r]), ['box', [w + 0.3, 0.13, 0.36], WD, p(0, h / 2 + 0.05, 0), r], ['box', [w + 0.34, 0.13, 0.46], WD, p(0, -h / 2 - 0.05, 0), r], ['box', [0.05, h, 0.29], WD, p(0, 0, 0), r], ['box', [w, 0.05, 0.29], WD, p(0, 0, 0), r]]; };
const taban = () => [
  ['box', [HW * 2 + 0.5, 0.9, HD * 2 + 0.5], ST2, [0, -0.47, 0], [0, 0, 0], 1, 0, 'tas'], ...Array.from({ length: 14 }, (_, i) => ['box', [HW * 2 - 0.1, 0.06, 0.47], ['#8a5f38', '#7d5431', '#94683f', '#845a35'][(i * 7) % 4], [0, -0.005, -HD + 0.29 + i * 0.48], [0, 0, 0], 1, 0, 'ahsap']),
  ['box', [2, 0.18, 0.75], ST, [0, -0.13, HD + 0.52]], ['box', [2.5, 0.18, 0.7], ST2, [0, -0.25, HD + 1.05]],
];
const kuzey = () => [
  ['box', [HW * 2 + 0.2, H0, 0.2], PL, [0, H0 / 2, -HD - 0.02], [0, 0, 0], 1, 0, false], ...[-1, 1].flatMap((s) => [['box', [0.24, H0, 0.28], WD, [s * HW, H0 / 2, -HD]], ['box', [0.18, H0, 0.3], WD, [s * 1.12, H0 / 2, -HD]]]), ['box', [HW * 2 + 0.3, 0.2, 0.32], WD, [0, H0 - 0.08, -HD]], ['box', [HW * 2, 0.16, 0.3], WD, [0, 0.1, -HD]],
  ...[-1, 1].flatMap((s) => [['box', [3.1, 0.09, 0.06], WL, [s * 2.72, 1.5, -HD + 0.12]], ['box', [3.1, 0.06, 0.05], WL, [s * 2.72, 0.62, -HD + 0.12]]]),
  // Ocak: taş gövde, karanlık ağız, kemer, raf, dövme ızgara, odunlar
  ['box', [2, 1.35, 0.72], ST, [0, 0.67, -HD + 0.38], [0, 0, 0], 1, 0, 'tas'], ['box', [1.55, H0 - 1.3, 0.5], ST2, [0, 1.3 + (H0 - 1.3) / 2, -HD + 0.27], [0, 0, 0], 1, 0, 'tas'], ['box', [1.16, 0.86, 0.1], '#120c0a', [0, 0.5, -HD + 0.73]], ['box', [1.3, 0.06, 0.5], '#2a1c16', [0, 0.04, -HD + 0.85]],
  ...[0, 1, 2, 3, 4, 5, 6].map((i) => { const a = PI * (i + 0.5) / 7; return ['box', [0.24, 0.28, 0.2], i % 2 ? ST : '#a3aab3', [cos(a) * 0.66, 0.6 + sin(a) * 0.36, -HD + 0.76], [0, 0, a - PI / 2]]; }), ...[-1, 1].map((s) => ['box', [0.22, 0.6, 0.2], '#a3aab3', [s * 0.68, 0.32, -HD + 0.76]]),
  ['box', [2.3, 0.13, 0.95], WD, [0, 1.42, -HD + 0.46], [0, 0, 0], 1, 0, 'ahsap'], ...[-0.24, 0, 0.24].map((x, i) => ['cyl', [0.07, 0.08, 0.72, 8], ['#5a3a22', '#4c301c', '#64422a'][i], [x * 0.6, 0.14 + (i === 1 ? 0.12 : 0), -HD + 0.9], [1.571, 0, 1.2 + x * 2]]),
  ...[[-0.85, '#4a9a6a'], [0.72, '#a8483c'], [0.92, '#4a78b0']].map(([x, c], i) => ['cyl', [0.08, 0.1, 0.22 + i * 0.04, 10], c, [x, 1.6 + i * 0.02, -HD + 0.6]]), ['cyl', [0.045, 0.05, 0.2, 8], '#efe4c8', [-0.6, 1.58, -HD + 0.62]], ['ball', [0.035, 6], '#ffc04a', [-0.6, 1.72, -HD + 0.62], [0, 0, 0], [1, 1.8, 1], 2],
];
const yan = (s) => [
  ['box', [0.2, H0, HD * 2], PL, [s * (HW + 0.02), H0 / 2, 0], [0, 0, 0], 1, 0, false], ...[-HD, 0.05 - HD / 3, HD / 2, HD].map((z) => ['box', [0.28, H0, 0.2], WD, [s * HW, H0 / 2, z]]), ['box', [0.32, 0.2, HD * 2 + 0.2], WD, [s * HW, H0 - 0.08, 0]], ['box', [0.3, 0.16, HD * 2], WD, [s * HW, 0.1, 0]], ...pencere(s * HW, 1.55, 0.3, PI / 2, 1.3, 1.05),
  ['box', [0.05, 1.15, 0.28], '#8a3a34/c', [s * (HW - 0.2), 1.55, -0.62]], ['box', [0.05, 1.15, 0.28], '#8a3a34/c', [s * (HW - 0.2), 1.55, 1.22]],
];
const cati = () => { const a = 0.6, L = [
  ...[-1, 1].flatMap((s) => [['box', [HW - 0.75, H0, 0.2], PL, [s * (0.75 + (HW - 0.75) / 2 + 0.05), H0 / 2, HD + 0.02], [0, 0, 0], 1, 0, false], ['box', [0.24, H0, 0.28], WD, [s * HW, H0 / 2, HD]], ['box', [0.2, H0 - 0.7, 0.3], WD, [s * 0.86, (H0 - 0.7) / 2, HD]], ...pencere(s * 2.7, 1.5, HD, 0, 1.2, 1), ['box', [HW - 0.85, 0.62, 0.3], ST, [s * 2.72, 0.29, HD + 0.03], [0, 0, 0], 1, 0, 'tas'], ['box', [0.14, 1.75, 0.26], WD, [s * 4.05, 1.75, HD], [0, 0, s * 0.42]], ['box', [0.14, 1.75, 0.26], WD, [s * 1.36, 1.75, HD], [0, 0, -s * 0.36]]]), ['box', [1.8, 0.66, 0.2], PL, [0, H0 - 0.33, HD + 0.02], [0, 0, 0], 1, 0, false], ['box', [2.1, 0.2, 0.36], WD, [0, 2.36, HD]], ['box', [HW * 2 + 0.3, 0.2, 0.32], WD, [0, H0 - 0.08, HD]], ...[-1, 1].map((s) => ['box', [HW - 0.8, 0.16, 0.3], WD, [s * 2.7, 0.1, HD]]),
  ['cyl', [2.02, 2.02, HW * 2 + 0.1, 3], PL, [0, H0 + 0.76, 0], [-1.5708, 0, 1.5708], [1.94, 1, 0.76], 0, false], ...[-1, 1].flatMap((s) => [['box', [0.14, 2.1, 0.18], WD, [s * (HW + 0.06), H0 + 1, 0]], ['box', [0.14, 0.16, 5], WD, [s * (HW + 0.06), H0 + 0.6, 0]]]),
  ...[0, 1, 2, 3, 4, 5, 6].flatMap((i) => [1, -1].map((s) => ['box', [HW * 2 + 1.1 - (i % 2) * 0.12, 0.17, 0.75], i % 2 ? R1 : R2, [0, H0 - 0.24 + (i + 0.5) * 0.385, s * (HD + 0.5 - (i + 0.5) * 0.558)], [s * a, 0, 0], 1, 0, 'kiremit'])), ['cyl', [0.17, 0.17, HW * 2 + 1.2, 8], WD, [0, H0 + 2.5, 0], [0, 0, 1.5708]], ...[-1, 1].map((s) => ['ball', [0.22, 10], AL, [s * (HW + 0.6), H0 + 2.5, 0]]),
  ['box', [1, 3.1, 0.8], ST, [0, H0 + 1.5, -HD + 0.35], [0, 0, 0], 1, 0, 'tas'], ['box', [1.24, 0.22, 1.02], ST2, [0, H0 + 3.05, -HD + 0.35]], ['cyl', [0.06, 0.06, 1, 6], IR, [1.25, 2.55, HD + 0.6], [1.571, 0, 0], 1, 0.8]]; return L; };
const kapi = () => [...[-0.5, -0.17, 0.17, 0.5].map((x, i) => ['box', [0.34, 2.24, 0.12], i % 2 ? '#74482a' : '#80512f', [0.72 + x, 1.13, 0], [0, 0, 0], 1, 0, 'ahsap']), ...[0.4, 1.8].map((y) => ['box', [1.3, 0.12, 0.17], IR, [0.7, y, 0], [0, 0, 0], 1, 0.8]), ['tor', [0.09, 0.02, 14], AL, [1.18, 1.08, 0.1], [0, 0, 0], 1, 1]];
const tabela = () => [['cyl', [0.07, 0.09, 1.9, 7], WD, [0, 0.95, 0]], ['box', [1.25, 0.62, 0.09], WL, [0, 1.55, 0.08], [0, 0, 0.03], 1, 0, 'ahsap'], ['box', [1.05, 0.42, 0.04], '#efe0bb', [0, 1.55, 0.14], [0, 0, 0.03]], ['cone', [0.24, 0.17, 4], R2, [-0.24, 1.66, 0.17], [0, 0, 0.03], [1, 1, 0.12]], ['box', [0.26, 0.16, 0.03], R1, [-0.24, 1.5, 0.17], [0, 0, 0.03]], ['cyl', [0.12, 0.12, 0.03, 14], AL, [0.26, 1.56, 0.17], [1.571, 0, 0], 1, 1]];
// Oda eşyaları basamağa göre gelir
const esya = (b) => {
  const L = [ // yatak, masa, iki tabure, askılıklar
    ['box', [1.35, 0.32, 2.3], WD, [-3.55, 0.24, 1.55]], ['box', [1.25, 0.24, 2.15], '#efe6d4/c', [-3.55, 0.48, 1.55]], ['box', [1.3, 0.12, 1.45], '#3f6a8a/c', [-3.55, 0.6, 1.95]], ['box', [1, 0.17, 0.42], '#fbf6ea/c', [-3.55, 0.65, 0.72]], ['box', [1.4, 0.95, 0.13], WD, [-3.55, 0.55, 0.36]], ['box', [1.4, 0.6, 0.13], WD, [-3.55, 0.36, 2.74]],
    ['cyl', [0.78, 0.78, 0.09, 20], WL, [2.75, 0.8, 1.2], [0, 0, 0], 1, 0, 'ahsap'], ['cyl', [0.12, 0.2, 0.78, 9], WD, [2.75, 0.4, 1.2]], ['cyl', [0.42, 0.46, 0.08, 12], WD, [2.75, 0.05, 1.2]], ...[[1.72, 1.55], [3.72, 0.75]].flatMap(([x, z]) => [['cyl', [0.25, 0.25, 0.07, 12], WO, [x, 0.46, z]], ['cyl', [0.09, 0.17, 0.44, 8], WD, [x, 0.22, z]]]),
    ['box', [0.42, 0.05, 0.32], '#7a2f2a', [2.62, 0.87, 1.3], [0, 0.5, 0]], ['box', [0.36, 0.03, 0.28], '#f1e8d2', [2.62, 0.9, 1.3], [0, 0.5, 0]], ['cyl', [0.07, 0.06, 0.14, 10], '#b8a070', [3.05, 0.92, 1.05], [0, 0, 0], 1, 0.7], ['cyl', [0.045, 0.05, 0.16, 8], '#efe4c8', [2.95, 0.93, 1.5]], ['ball', [0.035, 6], '#ffc04a', [2.95, 1.05, 1.5], [0, 0, 0], [1, 1.8, 1], 2],
    ...[0, 1, 2, 3].map((i) => ['cyl', [0.12, 0.12, 0.7, 9], ['#6a4a2e', '#7a5636'][i % 2], [-1.35 + (i % 2) * 0.05, 0.13 + (i > 1 ? 0.2 : 0), -HD + 0.45 + (i % 2) * 0.24], [0, 0, 1.571]]),
  ];
  if (b > 1) L.push( // kürk, kitaplık, sandık, avize
    ['cyl', [1.5, 1.5, 0.035, 26], '#d8c6a8', [0, 0.045, -0.95], [0, 0, 0], [1.15, 1, 0.72], 0, 'kumas'], ['cyl', [1.15, 1.15, 0.04, 24], '#b8875c', [0, 0.055, -0.95], [0, 0, 0], [1.15, 1, 0.72], 0, 'kumas'],
    ['box', [0.42, 2, 1.5], WD, [4.25, 1, -1.55]], ...[0.35, 0.88, 1.41].flatMap((y) => [['box', [0.2, 0.42, 1.34], '#2c1d12', [4.1, y + 0.2, -1.55]], ...Array.from({ length: 8 }, (_, i) => ['box', [0.24, 0.27 + (i * 5 % 3) * 0.04, 0.11], ['#8a3a34', '#3f6a8a', '#4f7a4a', '#c08a3a', '#6a4a8a'][(i * 3 + round(y * 10)) % 5], [4.02, y + 0.15, -2.1 + i * 0.155]])]),
    ['box', [0.95, 0.5, 0.6], WO, [-1.9, 0.27, 2.65], [0, 0, 0], 1, 0, 'ahsap'], ['cyl', [0.3, 0.3, 0.94, 12], WO, [-1.9, 0.5, 2.65], [0, 0, 1.571], [0.75, 1, 1], 0, 'ahsap'], ...[-0.3, 0.3].map((x) => ['box', [0.08, 0.56, 0.64], IR, [-1.9 + x, 0.29, 2.65], [0, 0, 0], 1, 0.8]), ['box', [0.14, 0.16, 0.05], AL, [-1.9, 0.5, 2.97], [0, 0, 0], 1, 1]);
  if (b > 2) L.push( // zırh askısı, sancaklar, halı
    ['cyl', [0.3, 0.34, 0.08, 14], WD, [3.9, 0.06, 2.65]], ['cyl', [0.05, 0.06, 1.3, 8], WD, [3.9, 0.7, 2.65]], ['ball', [0.3, 14], '#8794a6', [3.9, 1.22, 2.65], [0, 0, 0], [1, 1.12, 0.72], 0.8], ['tor', [0.21, 0.035, 18], AL, [3.9, 1.52, 2.65], [1.571, 0, 0], 1, 1], ...[-1, 1].map((s) => ['ball', [0.17, 12], '#9aa8ba', [3.9 + s * 0.33, 1.4, 2.65], [0, 0, 0], [1, 0.75, 1], 0.8]), ['ball', [0.17, 14], '#8794a6', [3.9, 1.78, 2.65], [0, 0, 0], [1, 1.15, 1], 0.8], ['box', [0.2, 0.04, 0.05], '#15181e', [3.9, 1.78, 2.81]], ['cone', [0.07, 0.3, 8], '#b8402f/c', [3.9, 2.08, 2.62]], ['cyl', [0.24, 0.32, 0.4, 12], '#5d4632/l', [3.9, 0.86, 2.65]],
    ['box', [3.3, 0.03, 1.5], '#7a2430/c', [0, 0.04, 1.75]], ['box', [2.95, 0.035, 1.18], '#a83a3e/c', [0, 0.045, 1.75]], ['box', [2.5, 0.04, 0.75], '#d9a441/c', [0, 0.047, 1.75]], ['box', [2.4, 0.043, 0.65], '#7a2430/c', [0, 0.049, 1.75]]);
  return L;
};
const avize = (b) => { const n = b > 2 ? 10 : 6, r = b > 2 ? 0.85 : 0.6; return [['cyl', [0.02, 0.02, 0.9, 5], IR, [0, 0.55, 0]], ['tor', [r, 0.045, 28], b > 2 ? AL : WD, [0, 0.1, 0], [1.571, 0, 0], 1, b > 2 ? 1 : 0], ...(b > 2 ? [['tor', [r * 0.5, 0.035, 22], AL, [0, 0.42, 0], [1.571, 0, 0], 1, 1], ['ball', [0.12, 12], AL, [0, 0.12, 0], [0, 0, 0], 1, 1]] : []), ['box', [r * 2, 0.05, 0.07], b > 2 ? AL : WD, [0, 0.1, 0], [0, 0, 0], 1, b > 2 ? 1 : 0], ['box', [0.07, 0.05, r * 2], b > 2 ? AL : WD, [0, 0.1, 0], [0, 0, 0], 1, b > 2 ? 1 : 0], ...Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2; return [['cyl', [0.035, 0.04, 0.16, 7], '#efe4c8', [cos(a) * r, 0.21, sin(a) * r]], ['ball', [0.04, 6], '#ffc65a', [cos(a) * r, 0.34, sin(a) * r], [0, 0, 0], [1, 1.9, 1], 2]]; }).flat()]; };
const bahce = () => { const L = [], F = ['#e8627a', '#ffd35a', '#ffffff', '#b07ae0', '#ff9a4a']; for (const s of [-1, 1]) { L.push(['box', [2.9, 0.3, 0.8], '#5a3d26', [s * 2.7, -0.25, HD + 0.75], [0, 0, 0], 1, 0, 'ahsap'], ['box', [2.7, 0.06, 0.62], '#3d2a1c', [s * 2.7, -0.09, HD + 0.75]]); for (let i = 0; i < 13; i++) { const x = s * 2.7 - 1.25 + i * 0.21, z = HD + 0.75 + ((i * 7) % 5 - 2) * 0.1, y = 0.12 + (i * 3 % 4) * 0.05; L.push(['cyl', [0.015, 0.02, y + 0.12, 5], '#4f8a3c', [x, (y - 0.1) / 2, z]], ['ball', [0.085, 7], F[(i * 3 + (s > 0 ? 1 : 0)) % 5], [x, y, z], [0, 0, 0], [1, 0.7, 1]]); } } return L; };

// ---------- Boss ödülleri ----------
const goz = (c, x, y, z, r = 0.035) => [-1, 1].map((s) => ['ball', [r, 7], c, [s * x, y, z], [0, 0, 0], 1, 2]), boynuz = (c, x, y, z, l, a, r = 0.055, m = 0) => [-1, 1].map((s) => ['cone', [r, l, 8], c, [s * x, y, z], [0, 0, -s * a], 1, m]);
const kask = (c, k, g) => [['ball', [0.2, 14], c, [0, 0.02, 0.16], [0, 0, 0], [1, 1.15, 1], 0.7], ['box', [0.24, 0.05, 0.08], '#0c0a10', [0, 0.03, 0.33]], ...goz(g, 0.06, 0.03, 0.375, 0.026), ['box', [0.05, 0.3, 0.06], k, [0, -0.03, 0.36], [0, 0, 0], 1, 0.8]];
const tac = (c, y, r = 0.17, n = 5) => [['tor', [r, 0.025, 16], c, [0, y, 0.15], [1.571, 0, 0], 1, 1], ...Array.from({ length: n }, (_, i) => { const a = PI * (i / (n - 1)); return ['cone', [0.035, 0.16, 5], c, [cos(a) * r, y + 0.08, 0.15 + sin(a) * r], [0, 0, 0], 1, 1]; })];
const kurk = (c, k) => [['ball', [0.2, 12], c + '/f', [0, 0.02, 0.12]], ['cone', [0.11, 0.32, 9], c + '/f', [0, -0.05, 0.36], [1.571, 0, 0]], ['ball', [0.045, 8], '#17120f', [0, -0.04, 0.52]], ...[-1, 1].map((s) => ['cone', [0.07, 0.2, 7], k + '/f', [s * 0.13, 0.22, 0.1], [0, 0, -s * 0.25]])];
const ODUL = {
  alpha: () => [...kurk('#3c4048', '#24262c'), ...goz('#ff5a3a', 0.08, 0.07, 0.29)],
  chief: () => [['ball', [0.21, 14], '#6f9a42', [0, 0, 0.16], [0, 0, 0], [1.1, 1, 1]], ...[-1, 1].map((s) => ['cone', [0.08, 0.34, 7], '#5f8838', [s * 0.32, 0.03, 0.12], [0, 0, -s * 1.35]]), ['cone', [0.05, 0.18, 7], '#5f8838', [0, -0.03, 0.4], [1.8, 0, 0]], ...goz('#ffd23a', 0.09, 0.05, 0.35), ...tac('#e8dcc0', 0.17)],
  queen: () => [['ball', [0.22, 14], '#3a2a4a', [0, 0, 0.16], [0, 0, 0], [1.1, 0.9, 1]], ...[[0.06, 0.08, 0.04], [0.14, 0.06, 0.03], [0.05, -0.02, 0.028], [0.12, -0.02, 0.025]].flatMap(([x, y, r]) => goz('#d06aff', x, y, 0.36, r)), ...[-1, 1].map((s) => ['cone', [0.04, 0.2, 6], '#e8dcc0', [s * 0.07, -0.2, 0.32], [PI, 0, s * 0.2]]), ...[-1, 1].flatMap((s) => [0.5, 0.05, -0.4].map((a) => ['rod', [[s * 0.16, 0, 0.12], [s * 0.42, a * 0.45, 0.2], 0.03, 0.015], '#2a1c36']))],
  stag: () => [['ball', [0.15, 12], '#9ab8c8/f', [0, 0, 0.14], [0, 0, 0], [0.9, 1.2, 1]], ['ball', [0.09, 10], '#c8dce6/f', [0, -0.12, 0.3], [0, 0, 0], [0.9, 0.9, 1.3]], ...goz('#7af0ff', 0.09, 0.03, 0.25, 0.028), ...[-1, 1].flatMap((s) => [[[0.06, 0.14, 0.12], [0.26, 0.4, 0.16]], [[0.26, 0.4, 0.16], [0.2, 0.6, 0.2]], [[0.18, 0.3, 0.15], [0.36, 0.34, 0.24]]].map(([a, b]) => ['rod', [[s * a[0], a[1], a[2]], [s * b[0], b[1], b[2]], 0.03, 0.012], '#8fe8ff', [0, 0, 0], [0, 0, 0], 1, 2]))],
  king: () => [['ball', [0.24, 14], '#5a7a3a/w', [0, -0.02, 0.15], [0, 0, 0], [1.15, 0.85, 1]], ...[-1, 1].map((s) => ['ball', [0.075, 9], '#7a9a48', [s * 0.13, 0.16, 0.24]]), ...goz('#ffe04a', 0.13, 0.17, 0.31, 0.04), ['box', [0.34, 0.03, 0.06], '#2a3818', [0, -0.08, 0.38]], ...tac(AL, 0.24, 0.13)],
  warden: () => [['gem', [0.2], '#8fd8ff', [0, 0, 0.18], [0, 0.4, 0], [1, 1.4, 1], 1.7], ...[[-0.18, 0.12, 0.5], [0.18, 0.12, -0.5], [-0.14, -0.16, 2.4], [0.14, -0.16, -2.4]].map(([x, y, a]) => ['cone', [0.06, 0.32, 6], '#c8f0ff', [x, y, 0.14], [0, 0, a], 1, 1.6]), ...goz('#ffffff', 0.06, 0.04, 0.36, 0.024)],
  kardev: () => [['ball', [0.23, 14], '#dfe8f0/f', [0, 0, 0.15]], ['ball', [0.15, 12], '#8fa4b8', [0, -0.04, 0.27], [0, 0, 0], [1, 0.95, 0.8]], ...goz('#5ad0ff', 0.06, 0.03, 0.38, 0.026), ...boynuz('#5c6470', 0.24, 0.16, 0.1, 0.32, 0.6), ...[-1, 1].map((s) => ['cone', [0.022, 0.1, 6], '#fff8e8', [s * 0.05, -0.1, 0.38]])],
  lord: () => [...kask('#3a2420', '#8a3a1c', '#ffb03a'), ...boynuz('#ff7a2a', 0.17, 0.24, 0.14, 0.32, 0.35, 0.05, 1.6)],
  cehennem: () => [...kask('#1c1a20', '#b8402f', '#ff4a2a'), ...boynuz('#7a1c18', 0.24, 0.2, 0.12, 0.42, 0.75, 0.06, 0.6)],
  boss: () => [['ball', [0.22, 14], '#5d7a3a', [0, 0, 0.13], [0, 0, 0], [0.95, 1.2, 0.9]], ['box', [0.2, 0.26, 0.08], '#7a5636', [0, -0.03, 0.32], [0, 0, 0], 1, 0, 'kabuk'], ...goz('#8aff6a', 0.075, 0.05, 0.37, 0.03), ...[-1, 1].flatMap((s) => [['rod', [[s * 0.1, 0.2, 0.12], [s * 0.34, 0.46, 0.14], 0.04, 0.015], '#6a4a2e'], ['rod', [[s * 0.2, 0.31, 0.13], [s * 0.18, 0.54, 0.16], 0.025, 0.01], '#6a4a2e'], ['ball', [0.07, 7], '#7fae4a', [s * 0.34, 0.45, 0.14]]])],
  titan: () => [['rock', [0.24, 3], '#6a5a4e', [0, 0, 0.14]], ...goz('#ff9a3a', 0.08, 0.04, 0.35, 0.035), ['box', [0.03, 0.26, 0.02], '#ff7a2a', [0.02, -0.1, 0.37], [0, 0, 0.5], 1, 2], ...boynuz('#4a3e36', 0.18, 0.22, 0.12, 0.26, 0.3, 0.07)],
  dokumaci: () => [['ball', [0.18, 12], '#241a30', [0, 0.04, 0.14], [0, 0, 0], [1, 1.25, 1]], ['ball', [0.12, 12], '#e8e0ee', [0, 0, 0.27], [0, 0, 0], [0.95, 1.25, 0.6]], ...goz('#c060ff', 0.05, 0.03, 0.33, 0.024), ['tor', [0.32, 0.012, 24], '#b08ad0', [0, 0, 0.07], [0, 0, 0], 1, 1.6], ...Array.from({ length: 6 }, (_, i) => ['box', [0.64, 0.01, 0.01], '#b08ad0', [0, 0, 0.07], [0, 0, i * PI / 6], 1, 1.6])],
  gelgit: () => [['ball', [0.2, 14], '#2f7d9d/w', [0, 0, 0.15], [0, 0, 0], [1, 1.1, 1]], ...goz('#a8fff0', 0.08, 0.05, 0.33, 0.032), ...[-1, 0, 1].map((x) => ['cone', [0.05, 0.3, 6], '#5ad0c8', [x * 0.14, 0.27, 0.12], [0, 0, -x * 0.4], [1, 1, 0.5]]), ...[-1, 0, 1].map((x) => ['rod', [[x * 0.07, -0.14, 0.26], [x * 0.12, -0.36, 0.22], 0.03, 0.012], '#3f9aa8'])],
  sahte: () => [['cone', [0.24, 0.5, 12], '#2a2434/c', [0, 0.08, 0.12]], ['ball', [0.13, 12], '#f0e6d0', [0, -0.02, 0.24], [0, 0, 0], [0.95, 1.25, 0.6]], ['box', [0.02, 0.3, 0.02], '#b8402f', [0, 0, 0.325]], ...goz('#1a1420', 0.05, 0.03, 0.31, 0.024)],
  aldric: () => [...kask('#7a6a4a', AL, '#ffe08a'), ...tac(AL, 0.22, 0.18, 7)],
  nharos: () => [...kask('#241c34', '#8a6aff', '#c9a4ff'), ...boynuz('#4a3a6a', 0.22, 0.26, 0.12, 0.5, 0.5, 0.06, 0.6), ...tac('#a98aff', 0.2, 0.17, 5)],
};
export const DUVAR = ['nharos', 'alpha', 'chief', 'queen', 'stag', 'king', 'warden', 'kardev', 'lord', 'cehennem', 'boss', 'titan', 'dokumaci', 'gelgit', 'sahte', 'aldric'].filter((k) => D.ENEMIES[k]);
const KOLON = [-1.55, 1.55, -2.3, 2.3, -3.05, 3.05, -3.8, 3.8];
const yer = (i) => (i ? [KOLON[(i - 1) % 8], i > 8 ? 2.68 : 2.02, -HD + 0.1, 0.72] : [0, 2.22, -HD + 0.54, 1.35]);
const plaka = (v) => [['cyl', [0.3, 0.3, 0.05, 6], v ? WD : '#4a3a2a', [0, 0, 0.02], [1.571, 0.5236, 0], [1, 1, 1.12]], ...(v ? [['tor', [0.27, 0.016, 6], AL, [0, 0, 0.05], [0, 0, 0.5236], [1, 1.12, 1], 1]] : [])];
export const odulParca = (k, v = true) => [...plaka(v), ...(v ? ODUL[k]().map((q) => (q[0] === 'rod' ? [q[0], q[1], q[2], q[3] || [0, 0, 0], q[4] || [0, 0, 0], q[5] || 1, q[6] || 0, false] : q)) : [])];

// ---------- Silah askısı: sahip olunmuş silahların en değerlileri ----------
const deger = (id) => { const q = D.ITEMS[id]; return q.r * 100 + q.lvl; };
export const askiN = () => [0, 4, 8, 8][E().s];
export const askida = () => E().w.filter((id) => D.ITEMS[id]).sort((a, b) => deger(b) - deger(a)).slice(0, askiN());
function tani() { const w = E().w; let yeni = 0; for (const it of G.S.inv) if (D.ITEMS[it.id]?.slot === 'weapon' && !w.includes(it.id)) { w.push(it.id); yeni = 1; } if (w.length > 40) { w.sort((a, b) => deger(b) - deger(a)); w.length = 40; } return yeni; }

// İçerideki kamera payı: 0 dışarıda, 1 içeride (game.js kamerayı buna göre alçaltır)
export const kad = { v: 0 };
let kok, bol = {}, kapiM, tab, sahne, imza = '', kapaliK = null, ici = false, t0 = 0;
const kur = (list, m = propMat) => { const g = list instanceof Buf ? list.geo() : merge(list), o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
// Dünya kurulurken: engeller, bahçe ışığı, ocağın ateşi. add ve glow world.js içinden gelir
export function build(glow, W, wall) {
  wall(CX, CZ - HD - 0.02, HW + 0.1, 0.14); for (const s of [-1, 1]) { wall(CX + s * (HW + 0.02), CZ, 0.14, HD); wall(CX + s * 2.75, CZ + HD, 1.95, 0.14); }
  wall(CX, CZ - HD + 0.42, 1.02, 0.42); wall(CX - 3.55, CZ + 1.55, 0.7, 1.2);
  W.fires.push([CX + FIRE[0], Y0 + 0.3, CZ - HD + 0.95, 0.85]); const g = glow(CX, 0.9, CZ - HD + 1.5, '#ff8a3a', 3.4); W.evIsik = g; glow(CX + 1.25, 2.4, CZ + HD + 1.05, '#ffb35a', 2.2);
}
export function init(scene) {
  if (V) return;
  sahne = scene; kok = new T.Group(); kok.position.set(CX, Y0, CZ); scene.add(kok); kapaliK = engel(CX, CZ + HD, 0.85); engel(CX + 2.75, CZ + 1.2, 0.72); bol.kitap = engel(CX + 4.25, CZ - 1.55, 0.55); bol.sandik = engel(CX - 1.9, CZ + 2.65, 0.55); bol.zirh = engel(CX + 3.9, CZ + 2.65, 0.4);
  bol.t = kur(taban(), icMat); bol.n = new T.Group(); bol.n.add(kur(kuzey(), icMat)); bol.w = kur(yan(-1), icMat); bol.e = kur(yan(1), icMat); bol.s = new T.Group(); bol.s.add(kur(cati()));
  // Kapının üstündeki fener
  bol.s.add(kur([['cyl', [0.12, 0.14, 0.3, 8], '#ffd27a', [1.25, 2.25, HD + 1.05], [0, 0, 0], 1, 2], ['cone', [0.2, 0.16, 8], '#39414f', [1.25, 2.47, HD + 1.05]], ['cyl', [0.16, 0.13, 0.06, 8], '#39414f', [1.25, 2.08, HD + 1.05]]]));
  kapiM = kur(kapi()); kapiM.position.set(-0.72, 0, HD + 0.02); bol.s.add(kapiM); tab = kur(tabela()); tab.position.set(2.1, -0.18, HD + 1.7); tab.rotation.y = 0.2; kok.add(bol.t, bol.n, bol.w, bol.e, bol.s, tab);
  for (const m of [bol.t]) m.castShadow = false; tazele();
}
const at = (o) => { o.parent?.remove(o); o.traverse((m) => m.geometry?.dispose()); };
// Basamağa, yenilen bosslara ve silahlara göre iç düzeni yeniden kurar
export function tazele() {
  if (!kok) return; const s = E().s, od = DUVAR.map((k) => (G.S.kc[k] > 0 ? 1 : 0)), si = s ? askida() : [], im = [s, od.join(''), si.join()].join('|'); if (im === imza) return; const ilk = imza.split('|')[0] !== '' + s; imza = im;
  for (const k of ['esya', 'av', 'odul', 'aski', 'bah']) if (bol[k]) { at(bol[k]); bol[k] = null; }
  kapiM.rotation.y = s ? -1.95 : 0; tab.visible = !s; for (const [q, x, v] of [[kapaliK, CX, !s], [bol.kitap, CX + 4.25, s > 1], [bol.sandik, CX - 1.9, s > 1], [bol.zirh, CX + 3.9, s > 2]]) q[0] = v ? x : 1e6;
  if (s) {
    bol.esya = kur(esya(s), icMat); kok.add(bol.esya); if (s > 1) { bol.av = kur(avize(s), icMat); bol.av.position.set(2.1, 2.35, -0.7); bol.av.castShadow = false; kok.add(bol.av); } if (s > 2) { bol.bah = kur(bahce()); kok.add(bol.bah); }
    const B = new Buf(); DUVAR.forEach((k, i) => { const [x, y, z, o] = yer(i); B.add(new Buf().parts(odulParca(k, !!od[i])), x, y, z, 0, o); }); if (s > 2) for (const q of [-1, 1]) B.add(new Buf().parts([['box', [0.5, 1.5, 0.03], q > 0 ? '#2c4f7c/c' : '#8a2f34/c', [0, 0, 0]], ['box', [0.34, 0.34, 0.035], AL + '/c', [0, 0.2, 0.005], [0, 0, 0.785]], ['cyl', [0.03, 0.03, 0.62, 6], AL, [0, 0.76, 0.02], [0, 0, 1.571], 1, 1]]), q * 4.28, 1.15, -HD + 0.2, 0, 0.9); bol.odul = kur(B, icMat); bol.n.add(bol.odul);
    if (si.length) { const g = new T.Group(); si.forEach((id, i) => { const b = itemBuf(id, 'weapon')[0]; b.sk = true; const q = b.geo(); q.computeBoundingBox(); const c = q.boundingBox.getCenter(new T.Vector3()), z = q.boundingBox.getSize(new T.Vector3()); q.translate(-c.x, -c.y, -c.z); if (z.y > z.x) q.rotateZ(PI / 2); const m = new T.Mesh(q, (g.userData.m ??= charMat())); m.scale.setScalar(min(1.25, 1.2 / max(z.x, z.y, z.z))); m.rotation.set(PI / 2, 0, 0); m.position.set(KOLON[i], 1.02, -HD + 0.24); m.castShadow = true; g.add(m); }); bol.aski = g; bol.n.add(g); }
  }
  if (ilk) G.W().sv++;
}

// ---------- Oyun ----------
export function al() {
  const e = E(), n = BAS[e.s], S = G.S; if (!n || S.lvl < n[2] || S.gold < n[1]) return false; S.gold -= n[1]; e.s++; tani(); tazele(); A.play('quest'); G.fx.ring(CX, CZ + HD, 6, '#ffd76a', 1); G.fx.spark(CX, 2.4, CZ + HD + 0.6, '#ffe08a', 40, 3.5, 0.18, 2.4, 1, 2);
  UI.banner(n[0], e.s === 1 ? 'Kapı açık. Hoş geldin.' : 'Evin güzelleşti.'); UI.sync(); save(); return true;
}
// Ocak başı: vakit geçmez, can ve iksir dolar, dinlenme etkisi başlar. Yatak: gece ya da gündüz de geçer
function dinlendin() { const e = E(), b = BAS[e.s - 1]; e.d = b[4] * 60; G.S.stat.ev = (G.S.stat.ev || 0) + 1; restat(); return `Dinlendin: ${b[4]} dakika boyunca %${b[3]} daha çok deneyim`; }
export function ocak() {
  const S = G.S, k = document.getElementById('kara'); if (!E().s || G.paused) return; G.paused = true; k.classList.add('on'); A.play('page');
  setTimeout(() => { heal(G.P.max); G.P.en = 100; S.potions = max(S.potions, 5); const t = dinlendin(); k.classList.remove('on'); G.paused = false; UI.toast(t, 4200); UI.sync(); save(); }, 700);
}
export function yatak() { const o = AS.restOff(); if (o) return UI.toast(o); if (AS.rest()) { const t = dinlendin(); setTimeout(() => UI.toast(t, 4200), 2600); } }
export const nitelik = (s) => { if (sure()) s.xp += oran(); };
export function spots(t) {
  if (V || G.run || hypot(G.P.x - CX, G.P.z - CZ) > 9) return; const s = E().s;
  if (!s) return t(CX + 1.2, CZ + HD + 1.3, 'Satılık ev', () => UI.open('ev'), 0.7);
  if (!icerde()) return; t(CX, CZ - 1.9, 'Ocak başında dinlen', ocak, 0.2); t(CX - 2.7, CZ + 1.4, AS.night() ? 'Sabaha kadar uyu' : 'Akşama kadar uyu', yatak); t(CX + 2.2, CZ + 1.6, 'Ev defteri', () => UI.open('ev'), 0.3);
}
// Ash'in ocak yanındaki yeri
export const kopek = () => (!V && E().s && icerde() ? [CX - 1.45, CZ - HD + 1.55, 0.75] : null);
export function update(dt) {
  if (!kok) return; const { S } = G, e = E(); if (e.d > 0) { e.d -= dt; if (e.d <= 0) { e.d = 0; restat(); UI.toast('Dinlenmenin etkisi geçti'); UI.sync(); } }
  const yakin = hypot(G.cx - CX, G.cz - CZ) < 46; if (kok.visible !== yakin) { kok.visible = yakin; G.W().sv++; } if ((t0 -= dt) <= 0) { t0 = 1.5; tani(); tazele(); if (!e.s && S.lvl >= BAS[0][2] && !S.seen.ev && G.zone?.id === 'koy' && !G.tut && !G.paused) { S.seen.ev = 1; UI.toast('Köyün batı kenarında satılık bir ev var. Haritada işaretli.', 5200); } }
  const i = e.s > 0 && icerde(); kad.v += ((i ? 1 : 0) - kad.v) * (1 - Math.exp(-4 * dt)); if (kad.v < 0.001) kad.v = 0; if (!yakin) return; if (i !== ici) { ici = i; G.W().sv++; if (i && !S.seen.evi) { S.seen.evi = 1; UI.banner('Evin', 'Ocak başında dinlenince bir süre daha çok deneyim kazanırsın'); } }
  // İçerideyken kameranın geldiği yandaki duvarlar kalkar
  const c = G.kam.position, x = c.x - CX, z = c.z - CZ, k = i && serbest(); bol.s.visible = !i || (k && z < HD - 0.2); bol.n.visible = !k || z > -HD + 0.3; bol.w.visible = !k || x > -HW + 0.3; bol.e.visible = !k || x < HW - 0.3; if (k && !bol.n.visible) bol.s.visible = false; if (bol.av) bol.av.visible = i && !k;
  if (bol.esya) bol.esya.visible = i || hypot(G.cx - CX, G.cz - CZ) < 26;
}
export const YER = [CX + 0.6, CZ + HD + 1.8];
