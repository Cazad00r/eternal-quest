// Görev motoru: ana ve yan görevler, savunma ve eşlik olayları, ilanlar, başarımlar ve yarık zindanı.
import { V, AD } from './yer.js';
import * as TR from './tarih.js';
import * as T from '../vendor/three.module.min.js';
import * as D from './data.js';
import { G, gainXp, give, save, clearField, rigOf, travelTo, worldReset, free } from './game.js';
import { mint, roll } from './esya.js';
import * as BN from './binek.js';
import * as BL from './balik.js';
import * as YD from './yoldas.js';
import { merge } from './geo.js';
import { propMat } from './models.js';
import { H, blocked, collide, solid, glowSprite, G as WG } from './world.js';
import * as HZ from './hazine.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import * as SF from './sinif.js';
import * as AR from './arastir.js';
import * as SV from './sinav.js';
import * as AV from './bossavi.js';
import * as LN from './lanet.js';
import { night } from './asci.js';
import { KAPI } from './denge.js';
import * as SE from './sefer.js';
import * as ZN from './zanaat.js';
import { kisa } from './tarif.js';
import * as IT from './itibar.js';
import * as GK from './gok.js';
import { NESNE, NESNE_ISIK, NESNE_AD } from './bolum3.js';

const { sin, cos, hypot, min, max, random, atan2 } = Math, S = () => G.S; let P;
const near = (x, z) => hypot(x - P.x, z - P.z), bossQ = () => D.QUESTS.findIndex((q) => q.id === 'boss');
// Hikâye beklemez ama acele de etmez: sıradaki ana görev, onun seviyesine gelene kadar kapalıdır. Başlanmış görev kapanmaz
export const siradaki = () => D.QUESTS[S().q];
export const kilit = () => { const q = siradaki(), m = S().mq; return q && q.lv > KAPI && q.lv > S().lvl && !m.n && !m.g?.length ? q : null; };
export const mainQ = () => (kilit() ? null : siradaki());
let kapali = null;
/** Seviye atlayınca: bekleyen ana görev açıldıysa haber verir */
export function seviye() { const k = kilit(), q = siradaki(); if (kapali && !k && q) { UI.banner(q.name, 'Hikâyenin sıradaki görevi açıldı'); worldReset(); /* Yankı gibi yalnız görevinde beliren yaratık da yerini alır */ revive(q); sync(); } kapali = k; UI.quest(); }
const RASTLANTI = ['gok', 'bsk', 'az', 'dev']; // zamanı oyuncunun elinde olmayan görevler: üç görevlik sınırı doldurmaz
export const sideQ = (id) => D.SIDES.find((q) => q.id === id);
export const isDone = (id) => S().sdn.includes(id), mainDone = (id) => S().q > D.QUESTS.findIndex((q) => q.id === id);
// Yürüyen bütün görevler: { q tanım, s durum }. Ana görevin durumu da aynı biçimdedir
export function active() { const o = [], q = mainQ(); if (q) o.push({ q, s: S().mq, main: true }); for (const id in S().sd) { const d = sideQ(id); if (d) o.push({ q: d, s: S().sd[id] }); } return o; }
/** Görevin haritada duran noktaları */
export const noktalar = (q) => props.filter((p) => p.q === q).map((p) => [p.x, p.z]);
// Süren bir olay varsa (tören, savunma, teslimat) ok ve yürüyüş ona bakar, başka görev izlense de
export const tracked = () => { const L = active(), e = G.ev; return (e?.q && e.t !== 'ambush' && L.find((a) => a.q.id === e.q.id)) || L.find((a) => a.q.id === S().trk) || L.find((a) => a.main) || L[0] || null; };
export const offers = (npc) => D.SIDES.filter((q) => q.npc === npc && !S().sd[q.id] && !isDone(q.id) && (q.need || q.lv - 1) <= S().lvl && (!q.req || isDone(q.req)) && (!q.mq || mainDone(q.mq)) && (!q.sinif || q.sinif === SF.sinif())).sort((a, b) => !!b.sinif - !!a.sinif);
const hasSpot = (q) => q.pts && ['gather', 'rescue', 'purify', 'track', 'order'].includes(q.t);

// ---------- Görev nesneleri ----------
const an = (n, f) => Array.from({ length: n }, (_, i) => f(i * 6.283 / n, i));
const MESH = {
  herb: () => [...an(5, (a) => ['cone', [0.06, 0.5, 6], '#3f9a8a', [cos(a) * 0.1, 0.2, sin(a) * 0.1], [sin(a) * 0.5, 0, -cos(a) * 0.5]]), ['ball', [0.13, 12], '#9fe8ff', [0.05, 0.55, 0.05], [0, 0, 0], 1, 1.8], ['ball', [0.09, 10], '#d5f6ff', [-0.13, 0.42, 0.05], [0, 0, 0], 1, 1.8]],
  lotus: () => [['cyl', [0.42, 0.42, 0.04, 14], '#3f6f3a', [0, 0.05, 0]], ...an(8, (a) => ['ball', [0.13, 9], '#d9c4ff', [cos(a) * 0.17, 0.17, sin(a) * 0.17], [sin(a) * 0.6, 0, -cos(a) * 0.6], [0.55, 1.4, 0.55]]), ...an(5, (a) => ['ball', [0.1, 8], '#f2e8ff', [cos(a) * 0.08, 0.24, sin(a) * 0.08], [0, 0, 0], [0.6, 1.4, 0.6]]), ['ball', [0.08, 10], '#fff0a0', [0, 0.27, 0], [0, 0, 0], 1, 1.8]],
  net: () => [...an(6, (a) => ['cyl', [0.02, 0.02, 1.1, 5], '#c9b48c', [cos(a) * 0.2, 0.1, sin(a) * 0.2], [1.45, a, 0]]), ['tor', [0.5, 0.035, 18], '#a58d5c', [0, 0.1, 0], [1.5, 0, 0]], ['tor', [0.28, 0.025, 14], '#c9b48c', [0, 0.14, 0], [1.6, 0, 0]], ...an(4, (a) => ['ball', [0.09, 9], '#d8643c', [cos(a) * 0.5, 0.14, sin(a) * 0.5]])],
  ore: () => [['rock', [0.55, 3], '#5a5250', [0, 0.25, 0]], ['rock', [0.35, 6], '#6a5f58', [0.4, 0.15, 0.2]], ...an(6, (a, i) => ['gem', [0.14], '#d8482c', [cos(a) * 0.36, 0.4 + (i % 2) * 0.14, sin(a) * 0.34], [0.5, a, 0.4], [0.8, 1.5, 0.8], 1.3])],
  ember: () => [['rock', [0.4, 5], '#2f2628', [0, 0.15, 0]], ...an(5, (a, i) => ['gem', [0.15], i % 2 ? '#ff7a2a' : '#ffc04a', [cos(a) * 0.17, 0.42, sin(a) * 0.17], [0.3, a, 0.2], [0.7, 1.7, 0.7], 1.9])],
  relic: () => [['cyl', [0.34, 0.4, 0.5, 12], '#7d838c', [0, 0.25, 0]], ['cyl', [0.24, 0.24, 0.07, 6], '#d9a441', [0, 0.85, 0], [1.4, 0.4, 0], 1, 1.4], ['gem', [0.12], '#7fd6ff', [0, 0.85, 0.05], [0, 0, 0], 1, 1.8]],
  kapan: () => [['tor', [0.34, 0.045, 18], '#5d6670', [0, 0.06, 0], [1.571, 0, 0], [1, 1, 1], 1], ...an(10, (a) => ['cone', [0.035, 0.16, 5], '#8b95a1', [cos(a) * 0.33, 0.14, sin(a) * 0.33], [-sin(a) * 0.5, 0, cos(a) * 0.5], [1, 1, 1], 1]), ['cyl', [0.03, 0.03, 0.9, 6], '#5d6670', [-0.6, 0.05, 0.1], [0, 0.2, 1.571], [1, 1, 1], 1], ['cyl', [0.07, 0.1, 0.7, 8], '#6a492c', [-1.05, 0.25, 0.15], [0.12, 0, 0.1]]],
  tied: () => [['cyl', [0.09, 0.12, 1.5, 8], '#6a492c', [0, 0.7, 0]], ['cone', [0.1, 0.2, 8], '#7a5532', [0, 1.52, 0]], ['tor', [0.13, 0.03, 14], '#c9b48c', [0, 1.05, 0], [1.571, 0, 0]], ['cyl', [0.022, 0.022, 0.95, 6], '#c9b48c', [0.45, 1.12, 0.15], [0, 0.3, 1.35]], ['box', [0.5, 0.35, 0.4], '#7a5a34', [-0.55, 0.17, 0.2], [0, 0.4, 0]]],
  track: () => [...[[-0.22, 0.1], [0.22, 0.55], [-0.2, -0.5], [0.24, -0.1]].flatMap(([x, z]) => [['tor', [0.13, 0.05, 14], '#3b2a1c', [x, 0.02, z], [1.571, 0, 0], [1, 1.25, 0.5]], ['ball', [0.05, 8], '#3b2a1c', [x, 0.02, z - 0.1]]]), ['tor', [0.16, 0.03, 14], '#aeb8c2', [0.55, 0.07, 0.2], [1.3, 0, 0.4], 1, 1.4]],
  clover: () => [...an(9, (a, i) => ['cyl', [0.012, 0.016, 0.34, 5], '#3f7a34', [cos(a) * 0.2, 0.16, sin(a) * 0.2], [sin(a) * 0.35, 0, -cos(a) * 0.35]]), ...an(9, (a, i) => ['ball', [0.075, 9], i % 3 ? '#ff9ecb' : '#fff0f6', [cos(a) * 0.27, 0.36 + (i % 2) * 0.05, sin(a) * 0.27], [0, 0, 0], 1, 1.35]), ...an(7, (a) => ['ball', [0.09, 8], '#4f9a3e', [cos(a) * 0.3, 0.06, sin(a) * 0.3], [0, 0, 0], [1, 0.3, 1]])],
  glyph: () => [['box', [0.7, 1.05, 0.2], '#8a8f98', [0, 0.5, 0], [-0.08, 0, 0]], ['cyl', [0.35, 0.35, 0.2, 14], '#8a8f98', [0, 1.02, -0.04], [1.49, 0, 0]], ...[0.45, 0.63, 0.81].map((y, i) => ['box', [0.42 - i * 0.06, 0.05, 0.04], '#8fe0ff', [0, y, 0.1 - y * 0.03], [-0.08, 0, 0], 1, 1.9])],
  crate: () => [['box', [0.9, 0.55, 0.6], '#5d4a30', [0, 0.2, 0], [0.15, 0, 0.12]], ['box', [0.96, 0.08, 0.66], '#7a8a5a', [0, 0.45, 0.02], [0.15, 0, 0.12]], ...[-0.3, 0.3].map((x) => ['box', [0.08, 0.6, 0.66], '#8a7a4a', [x, 0.2 + x * 0.1, 0], [0.15, 0, 0.12], 1, 0.8])],
  dugum: () => [['gem', [0.34], '#b26bff', [0, 1.15, 0], [0.3, 0.4, 0], [0.9, 1.35, 0.9], 1.6], ...an(7, (a, i) => ['cyl', [0.03, 0.05, 1.9, 6], i % 2 ? '#f4ecff' : '#d8c4e6', [cos(a) * 0.55, 0.62, sin(a) * 0.55], [-sin(a) * 0.75, 0, cos(a) * 0.75]]), ...[0.35, 0.62, 0.88].map((r, i) => ['tor', [r, 0.03, 18], '#efe4ff', [0, 0.72 - i * 0.27, 0], [1.57, 0, 0]]), ...an(3, (a) => ['ball', [0.13, 9], '#8a5ac0', [cos(a + 0.4) * 0.8, 0.1, sin(a + 0.4) * 0.8], [0, 0, 0], [1, 0.6, 1]])],
  cocoon: () => [['ball', [0.45, 14], '#d8c4e6', [0, 0.62, 0], [0, 0, 0.1], [0.85, 1.55, 0.85]], ...[0.3, 0.6, 0.9].map((y, i) => ['tor', [0.36 - Math.abs(y - 0.6) * 0.25, 0.035, 16], '#f4ecff', [0, y, 0], [1.4 + i * 0.2, 0, 0]]), ['ball', [0.13, 10], '#e8b890', [0, 1.05, 0.27]], ['ball', [0.12, 9], '#8a5ac0', [0.4, 0.1, 0.2], [0, 0, 0], [1, 0.6, 1]]],
  cage: () => [['cyl', [0.85, 0.85, 0.12, 16], '#5a4030', [0, 0.06, 0]], ['cyl', [0.85, 0.85, 0.12, 16], '#5a4030', [0, 2.05, 0]], ['cone', [0.9, 0.5, 12], '#6b4a2f', [0, 2.35, 0]], ...an(12, (a) => ['cyl', [0.035, 0.035, 2, 6], '#59616c', [cos(a) * 0.78, 1.05, sin(a) * 0.78], [0, 0, 0], 1, 0.7]), ['cap', [0.2, 0.55], '#a8472f', [0, 0.62, -0.1]], ['ball', [0.17, 12], '#e8b890', [0, 1.14, -0.08]], ['ball', [0.18, 12], '#5a3a22', [0, 1.2, -0.13]], ['box', [0.22, 0.28, 0.12], '#d9a441', [0, 1, 0.82], [0, 0, 0], 1, 1]],
  totem: () => [['cyl', [0.24, 0.32, 1.9, 9], '#4a3a30', [0, 0.95, 0], [0.04, 0, 0.05]], ...[0.55, 1.1, 1.6].map((y, i) => ['ball', [0.34 - i * 0.03, 12], '#5d4a3a', [0, y, 0.04], [0, 0, 0], [1, 0.75, 0.95]]), ...[0.6, 1.15, 1.65].flatMap((y) => [-0.11, 0.11].map((x) => ['ball', [0.05, 8], '#b8ff5a', [x, y, 0.33], [0, 0, 0], 1, 2])), ...an(4, (a, i) => ['cone', [0.05, 0.7, 5], '#d8c7a0', [cos(a) * 0.3, 1.9, sin(a) * 0.3], [sin(a) * 0.6, 0, -cos(a) * 0.6]])],
  lamp: () => [['cyl', [0.3, 0.42, 0.35, 8], '#6f7a72', [0, 0.17, 0]], ['cyl', [0.12, 0.16, 0.9, 8], '#7d8a80', [0, 0.75, 0]], ['box', [0.5, 0.45, 0.5], '#59635c', [0, 1.4, 0]], ['cone', [0.52, 0.36, 4], '#4a544d', [0, 1.8, 0], [0, 0.785, 0]], ['box', [0.3, 0.26, 0.54], '#20282a', [0, 1.4, 0]]],
  ward: () => [['cyl', [0.9, 1.1, 0.25, 16], '#7d8790', [0, 0.12, 0]], ['cyl', [0.6, 0.75, 0.3, 16], '#99a3ab', [0, 0.36, 0]], ['gem', [0.42], '#ffd76a', [0, 1.45, 0], [0, 0, 0], [0.75, 2, 0.75], 1.7], ...an(4, (a) => ['cap', [0.08, 0.9], '#b0b8c0', [cos(a) * 0.62, 0.9, sin(a) * 0.62], [sin(a) * -0.3, 0, cos(a) * 0.3]])],
  kehribar: () => [['rock', [0.5, 3], '#6a5a44', [0, 0.22, 0]], ['rock', [0.32, 6], '#7a6a50', [-0.4, 0.14, 0.2]], ...an(7, (a, i) => ['gem', [0.15], i % 2 ? '#ff9a1a' : '#ffd070', [cos(a) * 0.33, 0.42 + (i % 3) * 0.12, sin(a) * 0.32], [0.5, a, 0.4], [0.8, 1.7, 0.8], 1.7])],
  tas: () => [['rock', [0.62, 4], '#7d838c', [0, 0.1, 0], [0, 0, 0], [1.2, 0.4, 1.2]], ['box', [0.62, 1.7, 0.42], '#8a909a', [0, 0.95, 0], [0.03, 0, 0.04]], ['ball', [0.36, 14], '#8a909a', [0.03, 1.8, 0], [0, 0, 0], [0.9, 0.7, 0.62]], ['tor', [0.17, 0.03, 22], '#8fe0ff', [0, 1.3, 0.23], [0.03, 0, 0], 1, 1.9], ['gem', [0.09], '#d5f6ff', [0, 1.3, 0.24], [0, 0, 0], 1, 1.9], ...[0.5, 0.72].map((y) => ['box', [0.34, 0.045, 0.04], '#8fe0ff', [0, y, 0.22], [0.03, 0, 0], 1, 1.7])],
  mum: () => [['cyl', [0.4, 0.5, 0.3, 14], '#6f7680', [0, 0.15, 0]], ['cyl', [0.17, 0.19, 0.95, 14], '#efe4cc', [0, 0.76, 0]], ['cyl', [0.21, 0.2, 0.06, 14], '#fff6e0', [0, 1.22, 0]], ['cyl', [0.015, 0.015, 0.12, 5], '#2a2420', [0, 1.29, 0]]],
  sayfa: () => [['rock', [0.45, 5], '#767c84', [0, 0.16, 0]], ['box', [0.5, 0.02, 0.36], '#f4e8c8', [0, 0.46, 0.05], [0.35, 0.3, 0]], ...[0, 1, 2].map((i) => ['box', [0.36 - i * 0.07, 0.01, 0.02], '#4a3a2c', [0, 0.485 - i * 0.022, i * 0.08 - 0.02], [0.35, 0.3, 0]]), ['cone', [0.03, 0.36, 5], '#dfe8f4', [0.3, 0.62, 0], [0, 0, -0.5]]],
  canses: () => [...an(9, (a, i) => ['ball', [0.05 + (i % 3) * 0.025, 9], '#cfeef4', [cos(a) * (0.2 + i % 2 * 0.25), 0.08 + (i % 4) * 0.07, sin(a) * (0.2 + i % 2 * 0.25)], [0, 0, 0], 1, 0.9]), ['tor', [0.62, 0.03, 26], '#8fe0e8', [0, 0.05, 0], [1.571, 0, 0], 1, 1.6], ['cyl', [0.12, 0.26, 0.38, 14], '#a07a36', [0.1, 0.18, 0], [0.4, 0, 0.7], 1, 0.35]],
  kereste: () => [...[0, 1, 2].map((i) => ['cyl', [0.17, 0.19, 2.3, 10], ['#7a5430', '#8b6239', '#6a4528'][i], [i < 2 ? -0.2 + i * 0.42 : 0.02, i < 2 ? 0.18 : 0.5, 0], [1.571, 0, 0.04 * i]]), ...[0, 1, 2].flatMap((i) => [-1.16, 1.16].map((z) => ['cyl', [0.14, 0.14, 0.03, 10], '#d8b27a', [i < 2 ? -0.2 + i * 0.42 : 0.02, i < 2 ? 0.18 : 0.5, z], [1.571, 0, 0]])), ...[-0.6, 0.6].map((z) => ['tor', [0.42, 0.03, 16], '#c9b48c', [0.02, 0.28, z], [0, 0, 0], [1, 0.85, 1]])],
  rota: () => [['cyl', [0.45, 0.6, 0.3, 12], '#6f7680', [0, 0.15, 0]], ['cyl', [0.045, 0.06, 2.2, 8], '#5f3f26', [0, 1.3, 0], [0.05, 0, 0.06]], ...[1.5, 1.8, 2.1].map((y, i) => ['tor', [0.16 + i * 0.05, 0.025, 20], '#d9a441', [0.06, y, 0], [1.2, i * 0.7, 0], 1, 1.1]), ['gem', [0.14], '#8fe0ff', [0.08, 2.5, 0], [0, 0, 0], [0.8, 1.6, 0.8], 1.9]],
  mum2: () => [['cyl', [0.2, 0.24, 0.06, 14], '#8a6a3a', [0, 0.05, 0], [0, 0, 0], 1, 0.4], ['cyl', [0.09, 0.11, 0.32, 12], '#efe4cc', [0, 0.22, 0]], ['cyl', [0.012, 0.012, 0.09, 5], '#2a2420', [0, 0.42, 0]], ['ball', [0.05, 8], '#ffb45a', [0, 0.47, 0], [0, 0, 0], [0.8, 1.4, 0.8], 2], ['box', [0.34, 0.012, 0.24], '#f4e8c8', [0.32, 0.03, 0.12], [0, 0.4, 0]], ...[0, 1, 2].map((i) => ['box', [0.2 - i * 0.04, 0.008, 0.016], '#4a3a2c', [0.31, 0.042, 0.06 + i * 0.06], [0, 0.4, 0]])],
  tuzkafes: () => [['rock', [0.75, 4], '#eef2f2', [0, 0.35, 0], [0, 0, 0], [1.1, 0.8, 1]], ...an(7, (a, i) => ['gem', [0.3], i % 2 ? '#ffffff' : '#d8e4e6', [cos(a) * 0.55, 0.55 + (i % 3) * 0.16, sin(a) * 0.5], [sin(a) * 0.5, a, -cos(a) * 0.5], [0.6, 1.9, 0.6], 0.35]), ['cap', [0.2, 0.5], '#6a5a48', [0, 0.95, 0]], ['ball', [0.16, 12], '#e8b890', [0, 1.45, 0]], ['ball', [0.17, 10], '#f4f8f8', [0, 1.53, -0.03], [0, 0, 0], [1, 0.8, 1]]],
  canal: () => [...[-0.5, 0.5].map((x) => ['box', [0.12, 2.1, 0.12], '#5f3f26', [x, 1, 0]]), ['box', [1.3, 0.14, 0.18], '#6d4522', [0, 2.05, 0]], ['cyl', [0.14, 0.34, 0.5, 16], '#a07a36', [0, 1.62, 0], [0, 0, 0], 1, 0.4], ['tor', [0.34, 0.035, 20], '#c9963c', [0, 1.38, 0], [1.571, 0, 0], 1, 0.6], ['ball', [0.07, 9], '#59616c', [0, 1.3, 0]], ['cyl', [0.015, 0.015, 0.8, 5], '#c9b48c', [0, 0.95, 0]]],
  kabuk: () => [['ball', [0.5, 16], '#8a7a4a', [0, 0.16, 0], [0.15, 0, 0.1], [1.15, 0.62, 1]], ['tor', [0.5, 0.05, 22], '#d9a441', [0, 0.14, 0], [1.5, 0, 0], [1.12, 1, 1], 0.8], ...an(6, (a) => ['cone', [0.06, 0.24, 6], '#d9c48a', [cos(a) * 0.36, 0.4, sin(a) * 0.32], [sin(a) * 0.6, 0, -cos(a) * 0.6]])],
  agli: () => [['cap', [0.22, 0.6], '#5d6a78', [0, 0.62, 0], [0.25, 0, 0.08]], ['ball', [0.17, 12], '#e8b890', [0.02, 1.16, 0.1]], ['ball', [0.18, 10], '#4a3322', [0.02, 1.24, 0.05], [0, 0, 0], [1, 0.8, 1]], ...[0, 1, 2, 3].map((i) => ['tor', [0.52 - i * 0.09, 0.018, 18], '#cdb98c', [0, 0.12 + i * 0.36, 0], [1.571, 0, 0]]), ...[0, 1, 2, 3].map((i) => ['tor', [0.7, 0.016, 24], '#b9a474', [0, 0.72, 0], [0, i * 0.785, 0], [0.66, 1, 1]])],
  golgeci: () => SE.golgeci(),
  kanat: () => [['cyl', [0.4, 0.55, 0.35, 12], '#6c7a80', [0, 0.17, 0]], ['cyl', [0.07, 0.09, 2.5, 8], '#8a7a5a', [0, 1.4, 0], [0, 0, 0], 1, 0.6], ...an(4, (a) => ['box', [0.95, 0.42, 0.03], '#bfeaf0', [cos(a) * 0.6, 2.5 + sin(a) * 0.6, 0.12], [0.25, 0, a], 1, 0.7]), ['ball', [0.13, 12], '#d9a441', [0, 2.5, 0.14], [0, 0, 0], 1, 1]],
  kalip: () => [['box', [0.8, 0.5, 0.62], '#8a8074', [0, 0.25, 0]], ['box', [0.84, 0.08, 0.66], '#a89a86', [0, 0.5, 0]], ['gem', [0.17], '#ffcf6a', [0, 0.68, 0], [0, 0, 0], [0.8, 1.7, 0.8], 2], ...[-0.24, 0, 0.24].map((x) => ['box', [0.05, 0.28, 0.02], '#ffe6a0', [x, 0.26, 0.32], [0, 0, 0], 1, 1.8])],
  ayna: () => SE.aynaMesh(),
  camcicek: () => [...an(5, (a) => ['cone', [0.03, 0.42, 6], '#7fc8b8', [cos(a) * 0.1, 0.18, sin(a) * 0.1], [sin(a) * 0.4, 0, -cos(a) * 0.4]]), ['cyl', [0.02, 0.025, 0.55, 6], '#8fd8c8', [0, 0.3, 0]], ...an(6, (a) => ['gem', [0.12], '#ffd0e8', [cos(a) * 0.15, 0.62, sin(a) * 0.15], [sin(a) * 0.9, 0, -cos(a) * 0.9], [0.55, 1.5, 0.25], 1.2]), ['ball', [0.07, 10], '#fff6d0', [0, 0.64, 0], [0, 0, 0], 1, 1.8]],
  reward: () => [['box', [1.2, 0.6, 0.8], '#4a2f6a', [0, 0.32, 0]], ['cyl', [0.4, 0.4, 1.2, 18], '#5a3a80', [0, 0.6, 0], [0, 0, 1.57]], ...[-0.42, 0.42].map((x) => ['box', [0.13, 0.95, 0.88], '#e0a93a', [x, 0.48, 0], [0, 0, 0], 1, 1]), ['gem', [0.16], '#c9a4ff', [0, 0.72, 0.44], [0, 0, 0], 1, 1.9]],
};
const GLOW = { dugum: '#c79aff', canses: '#8fe0e8', kereste: '#ffd98a', rota: '#8fe0ff', mum2: '#ffb45a', tuzkafes: '#eef6f6', canal: '#ffd98a', kabuk: '#ffcf8a', agli: '#ffd98a', golgeci: '#ffd98a', kanat: '#bfeaf0', kalip: '#ffcf6a', ayna: '#9fe8f0', camcicek: '#ffd0e8', kapan: '#ffd98a', tied: '#ffd98a', track: '#ffd98a', clover: '#ffa8d4', herb: '#5fd0ff', lotus: '#c9a4ff', net: '#ffc08a', ore: '#ff7a4a', ember: '#ff8a2a', relic: '#7fd6ff', glyph: '#8fe0ff', crate: '#bfe08a', cocoon: '#d59aff', cage: '#ffc46a', totem: '#a8ff5a', lamp: '#8fa8a0', ward: '#ffd76a', reward: '#c08aff', kehribar: '#ffb52e', tas: '#8fe0ff', mum: '#ffe0a0', sayfa: '#ffe6a0', isik: '#ffc04a' };
Object.assign(MESH, NESNE); Object.assign(GLOW, NESNE_ISIK);
const meshes = {}, props = []; let scene;
export function prop(kind, x, z, extra = {}) { const o = kind === 'ward' || kind === 'reward' ? { x, z } : free(x, z, 0.9); const g = new T.Group(), m = new T.Mesh(meshes[kind] ??= merge(MESH[kind]()), propMat), s = glowSprite(GLOW[kind], kind === 'ward' || kind === 'reward' ? 4 : 2.2); m.castShadow = true; if (kind === 'dugum') m.scale.setScalar(1.55); s.position.y = kind === 'ward' ? 1.4 : 0.7; if (kind === 'tied') extra.at = BN.tie(o.x + 0.9, o.z + 0.3, (x * 3) % 6); if (kind === 'kapan') extra.tz = YD.trap(o.x + 0.12, o.z + 0.35); g.add(m, s); g.position.set(o.x, H(o.x, o.z), o.z); g.rotation.y = (x * 7 + z * 3) % 1 - 0.5; scene.add(g); const r = { kind, x: o.x, z: o.z, g, ...extra }; props.push(r); return r; }
export function unprop(p) { scene.remove(p.g); if (p.tz) YD.free(p.tz); if (p.at && !p.at.free) BN.dropTied(p.at); const i = props.indexOf(p); if (i >= 0) props.splice(i, 1); }
// Yürüyen görevlere göre haritadaki nesneleri tazeler
export function sync() {
  kapali = kilit();
  const want = new Map(); for (const { q, s } of active()) if (hasSpot(q) && !s.ok && !!q.kita === !!V && (!q.ayna || G.eski > 0)) q.pts.forEach(([x, z], i) => { if (q.t === 'track' ? i === s.n : !s.g.includes(i)) want.set(q.id + i, [q, i, x, z]); }); { const m = mainQ(); if (m?.t === 'fish') BL.give(); }
  for (const p of [...props]) if (p.key) { if (want.has(p.key)) want.delete(p.key); else unprop(p); } for (const [key, [q, i, x, z]] of want) prop(q.prop, x, z, { key, q, i });
  SE.npcler();
  // Köylüler kendi işine village.js ile döner; yalnız Flint, kuzey görevlerinde yerinden ayrılır
  for (const n of G.npcs) { if (n.kendi) continue; const e = mainQ(), go = !!(e && !!e.kita === !!V && e.npc === n.k && (e.id === 'north' || e.t === 'escort')); n.home ??= [n.x, n.z, n.d]; if (G.ev?.npc || go === !!n.away) continue; const [x, z] = go ? (n.pos || (e.path || D.QUESTS.find((q) => q.t === 'escort').path)[0]) : n.home; n.x = x; n.z = z; n.away = go; if (!go) n.pos = null; n.r.root.position.set(x, H(x, z), z); }
  WG.sealed = S().q < bossQ(); UI.quest();
}
export function init(sc) {
  scene = sc; P = G.P; if (!V) { portal.rig = rigOf('rift'); const [px, pz] = D.PORTAL, o = { x: px, z: pz }; collide(o, 1.2); portal.x = o.x; portal.z = o.z; portal.rig.root.position.set(o.x, H(o.x, o.z), o.z); portal.rig.root.rotation.y = -0.35; scene.add(portal.rig.root); solid(o.x, o.z, 0.9); }
  const [bx, bz] = D.BOARD, b = new T.Mesh(merge([...[-0.85, 0.85].map((x) => ['cyl', [0.09, 0.11, 2.3, 8], '#5f3f26', [x, 1.1, 0]]), ['box', [1.95, 1.2, 0.1], '#8b6239', [0, 1.45, 0]], ['box', [2.1, 0.12, 0.35], '#5f3f26', [0, 2.12, 0.05], [0.3, 0, 0]], ...[[-0.55, 1.55, '#f0e2bd'], [0.02, 1.4, '#e6d3a3'], [0.55, 1.6, '#f5ebce'], [-0.3, 1.1, '#e6d3a3']].map(([x, y, c], i) => ['box', [0.4, 0.5, 0.03], c, [x, y, 0.07], [0, 0, (i % 2 ? 1 : -1) * 0.07]]), ...[[-0.55, 1.76], [0.02, 1.61], [0.55, 1.81]].map(([x, y]) => ['ball', [0.035, 8], '#c8452f', [x, y, 0.1]])]), propMat);
  b.position.set(bx, H(bx, bz), bz); b.rotation.y = -0.3; b.castShadow = true; scene.add(b); solid(bx, bz, 0.7); prop('ward', 0, 0).g.visible = false; unprop(props[props.length - 1]);
}
const portal = { x: 0, z: 0 };

// ---------- İlerleme ----------
export const count = (a, n = 1) => { const { q, s } = a; if (s.ok) return; s.n = min(q.n, s.n + n); if (s.n >= q.n) finish(a); else { UI.quest(); save(); } };
export function pay(p, title, extra = '') { const s = S(); s.gold += p.gold; s.iron += p.iron; s.dust += p.dust; UI.banner(title, `+${p.xp} deneyim, +${p.gold} altın${p.iron ? `, +${p.iron} demir` : ''}${p.dust ? `, +${p.dust} toz` : ''}${extra}`); A.play('quest'); gainXp(p.xp); }
function finish(a) {
  const { q, s } = a, st = S(); G.auto = null;
  if (a.main) { pay(D.questPay(q), `${q.name} tamamlandı`); if (q.shard) { st.shards = max(st.shards, q.shard); UI.banner(['', '', 'Mavi Kristal', 'Beyaz Kristal', 'Kızıl Kristal', 'Kehribar Kristal', 'Mor Kristal', 'Turkuaz Kristal'][q.shard], `Yedi parçanın ${q.shard} tanesi sende`); } st.q++; st.qid = siradaki()?.id || 'bitti'; st.mq = { n: 0, g: [] }; const nx = siradaki(); if (nx && D.QUESTS[st.q - 1].act !== nx.act) UI.banner(D.ACTS[nx.act], 'Yeni bir bölüm başlıyor'); if (q.id === 'final') { st.stat.story = 1; UI.finish(); } if (q.id === 'x_veda') { st.stat.story2 = 1; UI.finish(1); } if (q.id === 'c_isolde') { st.stat.story3 = 1; UI.finish(2); } if (q.id === 'f_son') st.stat.story5 = 1; if (q.saha) GK.don(q); if (q.gemi) SE.don(); sonra(q); if (q.id === 'golem') UI.toast('Muhafız Tapınağı\'nın mührü kalktı', 4000); else if (kilit()) UI.toast(`Hikâye ${nx.lv}. seviyede sürecek. Şimdi ilanlar, yan görevler, av ve maden seni bekliyor`, 5200); else if (nx) UI.toast(`Sıradaki görev: ${nx.name}. Yer: ${kisa(nx)}`, 4600); worldReset(); revive(nx); }
  else { s.ok = 1; A.play('quest'); UI.toast(`${q.name}: ${D.adi(q.npc).split(' ').pop()} seni bekliyor`, 3600); }
  sync(); UI.sync(); save();
}
export const advance = (a) => count(a);
// Görevin son sözleri dövüş yatışınca söylenir; kimi görev bir karar bekler
let soylenecek = null;
function sonra(q) { if (q.son || q.secim) soylenecek = { q, t: q.t === 'duel' ? 2.6 : 1.1 }; }
// Sayfa karar verilmeden kapandıysa soru yeniden sorulur (14. bölümden sonrası için)
const bekleyenKarar = () => { const i = D.QUESTS.findIndex((q, n) => n < S().q && q.act > 12 && q.secim && !!q.kita === !!V && !S().sec?.[q.sec]); return i < 0 ? null : D.QUESTS[i]; };
function soyle(dt) {
  if (!soylenecek || G.paused || G.run || G.ev || P.state === 'dead' || (soylenecek.t -= dt) > 0) return; const { q } = soylenecek; soylenecek = null; if (P.fish) BL.stop();
  UI.dialog(q.son || [], !q.secim ? null : (v) => { const k = q.secim[1 + v]; (S().sec ??= {})[q.sec || 'aldric'] = k[0]; D.dalla(S().sec); GK.kararAn(q, k[0]); sync(); save(); UI.dialog([[q.kim?.[k[0]] || 'Aldric', k[2]]], () => GK.kararSon(q, k[0])); }, q.secim && { kim: q.kita ? 'Sen' : 'Quill', soru: q.secim[0], a: q.secim[1][1], b: q.secim[2][1] });
}
export function turnIn(q) { const s = S(), a = { ...D.questPay(q) }; delete s.sd[q.id]; s.sdn.push(q.id); s.stat.side = s.sdn.length; if (s.trk === q.id) s.trk = null; pay(a, `${q.name} tamamlandı`); if (q.item) give(q.item, { odul: 1 }); if (q.gift) give(gift(q.gift), { odul: 1 }); { const p = q.at || q.pts?.[0]; if (p) IT.gorev(p[0], p[1]); } sync(); UI.sync(); save(); }
// Hediye: seviyene uygun, en az istenen nadirlikte, tercihen elindekini geçen bir eşya
export function gift(r) { const L = Object.keys(D.ITEMS).filter((id) => D.ITEMS[id].r >= min(3, r) && D.ITEMS[id].r <= r + (random() < 0.15) && D.ITEMS[id].lvl <= S().lvl + 1 && !D.ITEMS[id].only && SF.uygun(id) && !SF.SINIF[SF.sinif()].kit.includes(id)); const have = (id) => S().inv.some((i) => i.id === id); return (L.filter((i) => !have(i))[0] && L.filter((i) => !have(i))[random() * L.filter((i) => !have(i)).length | 0]) || L[random() * L.length | 0] || 'demir_kalkan'; }

export function onKill(e) {
  const s = S(), st = s.stat; if (e.c.big) st[e.c.still ? 'stone' : 'big'] = (st[e.c.still ? 'stone' : 'big'] || 0) + 1; st.kills = s.kills;
  if (!e.minion) for (const a of active()) if (D.sayilir(a.q.kill, e.k)) { if (a.q.gece && !night()) UI.toast('Gündüz sayılmaz. Bu iş geceye kalmış'); else count(a); }
  bump('kill', e.k, e); if (e.lvl >= s.lvl - 3) bump('any'); if (e.c.big) bump(e.c.still ? 'stone' : 'big');
}
export function stat(n) { const s = S().stat; s[n] = (s[n] || 0) + 1; if (n === 'parry' || n === 'dodge') bump('perfect'); if (n === 'chest') bump('chest'); for (const a of active()) if (a.q.t === 'feat' && (a.q.key === n || (a.q.key === 'perfect' && (n === 'parry' || n === 'dodge')))) count(a); }
// Sayaçlı görevler: yemek, günlük sayfası, gece baskını, seçilmiş yaratık, gök taşı
export const did = (key) => { for (const a of active()) if (a.q.t === 'say' && a.q.key === key) count(a); };
export const fished = (id) => { for (const a of active()) if (a.q.t === 'fish' && (!a.q.fish || a.q.fish === id)) count(a); };
export const upgraded = () => { stat('up'); for (const a of active()) if (a.q.t === 'upgrade') count(a); };

// ---------- Konuşma ----------
const soz = (id) => (typeof D.TALK[id] === 'function' ? D.TALK[id](S()) : D.TALK[id]).map(([k, t]) => [k, SF.KENDI.has(id) ? SF.dil(t) : t]);
const say = (npc, L, id) => (typeof L === 'string' ? [L] : L).map((t) => [npc.n.split(' ').pop(), SF.KENDI.has(id) ? SF.dil(t) : t]);
const heard = (k) => D.REACT.find((r) => r[1] === k && !S().rk?.includes(r[0]) && r[2](S()));
export function mark(n) { if (n.k === 'elara' && AR.hazir()) return ['?', '#8dff9a']; const q = mainQ(); if (q?.t === 'talk' && q.npc === n.k) return ['!', '#ffc13a']; if (q?.t === 'upgrade' && D.rol(n.k) === 'borin') return ['!', '#ffc13a']; if (q?.t === 'escort' && n.k === q.npc && !G.ev) return ['!', '#ffc13a']; for (const id in S().sd) { const d = sideQ(id); if (d?.npc === n.k && S().sd[id].ok) return ['?', '#8dff9a']; if (d?.t === 'courier' && d.to === n.k) return ['?', '#8dff9a']; } if (S().sozb?.[n.k]) return ['…', '#ffe9b9']; return offers(n.k).length ? ['!', '#8fd6ff'] : (n.hrT = (n.hrT || 0) - 1) < 0 ? (n.hrT = 90, (n.hr = !!heard(n.k)) ? ['…', '#ffe9b9'] : null) : n.hr ? ['…', '#ffe9b9'] : null; }
export function talk(n) {
  const s = S(), q = mainQ(); if (D.rol(n.k) === 'mira' && s.potions < D.POT_MAX) { s.potions = D.POT_MAX; UI.toast('İksirlerin dolduruldu'); }
  if (q?.t === 'talk' && q.npc === n.k) return UI.dialog(soz(q.id), () => count(active()[0]));
  if (q?.t === 'escort' && q.npc === n.k) return startEscort(active()[0], n);
  if (q?.t === 'upgrade' && n.k === 'borin' && !s.met) return UI.dialog(soz('smith'), () => { s.met = 1; s.gold = max(60, s.gold); if (ZN.sayi('demir_k') < 2) ZN.ekle('demir_k', 2); UI.open('smith'); });
  { const b = s.sozb?.[n.k]; if (b) { delete s.sozb[n.k]; save(); return UI.dialog(say(n, sideQ(b).end)); } } // götürülen işin sahibi haberi alınca söyler
  for (const id in s.sd) { const d = sideQ(id); if (d.t === 'courier' && d.to === n.k) { G.ev = null; s.sd[id].ok = 1; UI.toast('Teslimat zamanında yetişti!'); turnIn(d); if (d.al) { (s.sozb ??= {})[d.npc] = id; save(); UI.dialog(say(n, d.al)); } return; } if (d.npc === n.k && s.sd[id].ok) return UI.dialog(say(n, d.end), () => turnIn(d)); }
  const o = offers(n.k)[0]; if (o) { if (Object.keys(s.sd).filter((id) => !RASTLANTI.includes(sideQ(id)?.key)).length >= 3 && !RASTLANTI.includes(o.key)) { UI.toast('En çok üç yan görev taşıyabilirsin'); } else return UI.dialog(say(n, o.say, o.id), () => accept(o)); }
  const R = heard(n.k); if (R) { (s.rk ??= []).push(R[0]); save(); const w = { borin: ['smith'], silahci: ['shop', 'silah'], zirhci: ['shop', 'zirh'], efsuncu: ['enchant'], mira: ['iksir'] }[D.rol(n.k)]; return UI.dialog(say(n, R[3]), w ? () => UI.open(...w) : null); }
  const r = D.rol(n.k); if (r === 'borin') return UI.open('smith'); if (r === 'silahci') return UI.open('shop', 'silah'); if (r === 'zirhci') return UI.open('shop', 'zirh'); if (r === 'efsuncu') return UI.open('enchant'); if (r === 'mira') return UI.open('iksir'); if (n.k === 'elara' && AR.acikMi()) return UI.open('ars'); if (n.k === 'seyis' && BN.own()) return UI.open('ahir'); if (n.k === 'seyis' && s.lvl < BN.NEED) return UI.dialog(say(n, D.IDLE.seyis0)); const L = D.IDLE[n.k]; UI.dialog(say(n, L[random() * L.length | 0]), r === 'can' ? () => UI.open('quest') : null);
}
// Görevin tek hedefi o sırada ölüyse bekletmeden geri gelir
const revive = (q) => { if (q?.kill && q.n <= 4) for (const m of G.mobs) if (q.kill.includes(m.k) && m.st === 'dead' && !m.minion) m.t = 1e4; };
function accept(q) { const s = S(); s.sd[q.id] = { n: 0, g: [] }; if (!RASTLANTI.includes(q.key)) s.trk = q.id; /* rastlantı bekleyen görev izlenen görevin yerini almaz */ if (q.t === 'fish') BL.give(); UI.banner(q.name, `${q.goal}. Yer: ${kisa(q)}`); A.play('quest'); revive(q); if (q.t === 'courier') G.ev = { t: 'time', q, left: q.time }; sync(); UI.sync(); save(); }
export function abandon(id) { delete S().sd[id]; if (S().trk === id) S().trk = null; if (G.ev?.q?.id === id) endEvent(); sync(); save(); }

// ---------- Olaylar: savunma, pusu, eşlik ----------
export function ring(list, x, z, r, lvl, opt = {}) { const o = []; for (let i = 0; i < list.length; i += 2) for (let n = 0; n < list[i + 1]; n++) { let a = random() * 6.3, t = 0; while (blocked(x + cos(a) * r, z + sin(a) * r, 0.9) && t++ < 14) a += 0.5; o.push(G.spawn(list[i], lvl, x + cos(a) * r, z + sin(a) * r, opt)); } return o; }
export const lvOf = (q) => max(q.lv, S().dark ? S().lvl : 0);
export function endEvent() { const e = G.ev; G.ev = null; if (!e) return; for (const m of e.L || []) if (m.st !== 'dead') { m.st = 'dead'; m.t = 1; } if (e.ward) unprop(e.ward); UI.boss(null); }
export function fail(msg) { if (!G.ev) return; const e = G.ev; endEvent(); if (e.t === 'time') delete S().sd[e.q.id]; if (e.npc) { e.npc.pos = null; e.npc.away = false; } UI.banner('Başarısız', msg); A.play('no'); sync(); save(); }
// Savunma ve eşlikte bir yere takılıp gelemeyen yaratık görevi kilitlemesin: 9 saniye ne sana ne hedefe yaklaşamazsa yakına alınır
function yetis(m, d, cx, cz, dt) {
  const y = min(d, near(m.x, m.z)); if (y < 5 || y < (m.yk ?? 99) - 0.5) { m.yk = y; m.yt = 0; return; } if ((m.yt += dt) < 9) return; m.yt = 0; m.yk = 99;
  for (let i = 0, a = random() * 6.3; i < 14; i++, a += 0.45) { const x = cx + cos(a) * 6, z = cz + sin(a) * 6; if (!blocked(x, z, 0.9)) { m.x = x; m.z = z; m.vx = m.vz = 0; G.fx.ring(x, z, 2, '#ffb070', 0.5); return; } }
}
function startDefend(a) { const { q } = a; G.ev = { t: 'defend', a, q, x: q.at[0], z: q.at[1], w: 0, gap: 1.2, hp: 100, L: [], ward: prop('ward', ...q.at), bos: q.dost }; if (q.dost) clearField(); UI.banner('Savunma', q.tas ? `Yaratıkları yaklaştırma: ${q.tas}` : 'Yaratıkları taştan uzak tut'); A.play('bigwarn'); }
function startEscort(a, n) { const { q } = a; UI.dialog([[q.ad || 'Flint', q.soz || 'Ben önden giderim. Bir şey yaklaşırsa seslen.']], () => { G.ev = { t: 'escort', a, q, npc: n, i: 1, hp: 100, L: [], amb: 0, gap: 0 }; UI.banner('Eşlik', `${q.ad || 'Flint'} önden gidiyor, yanından ayrılma`); }); }
const bar = (name, hp) => ({ hp, max: 100, phase: 1, fake: 1, c: { name } }); let barE = null;
export function update(dt) {
  if (portal.rig) { const pr = portal.rig.root; pr.visible = near(portal.x, portal.z) < 36; portal.rig.body.scale.setScalar(1 + sin(G.time * 2) * 0.02); }
  for (const p of props) { const d = near(p.x, p.z); p.g.visible = d < (p.q?.ses ? 6 : 36); if (p.kind === 'ward') p.g.children[0].rotation.y += dt * 0.3; p.g.children[1].material.opacity = 0.5 + 0.25 * sin(G.time * 3 + p.x); }
  soyle(dt); if (G.run) return runUpd(dt); const e = G.ev; G.bar = null; if (!e || e.t === 'race') { barE = null; if (e && P.state === 'dead') fail('Yarış yarım kaldı'); return; } if (P.state === 'dead') return YD.umut() ? undefined : fail('Yeniden deneyebilirsin');
  if (e.t === 'time') { const o = e.left; e.left -= dt; if (Math.ceil(o) !== Math.ceil(e.left)) UI.quest(); if (e.left <= 0) fail(`${e.q.gec || 'Süre doldu'}. ${D.adi(e.q.npc)} yeniden verir`); return; }
  if (SV.benim(e.q) && e.t !== 'ambush') { const b = SV.update(dt, e); if (!b || G.ev !== e) return; if (!barE || barE.ev !== e) barE = Object.assign(bar(b[0], 100), { ev: e }); barE.hp = min(100, max(0, b[1])); barE.pz = b[2] ? [b[2], 0] : null; G.bar = barE; return; }
  e.L = e.L.filter((m) => m.st !== 'dead'); for (const m of e.L) m.aggro = max(m.aggro || 0, 2);
  if (e.t === 'ambush') { if (!e.L.length) G.ev = null; else if (e.L.every((m) => near(m.x, m.z) > 34)) endEvent(); return; }
  const cx = e.npc ? e.npc.x : e.x, cz = e.npc ? e.npc.z : e.z; let hurt = 0; for (const m of e.L) { const d = hypot(m.x - cx, m.z - cz); yetis(m, d, cx, cz, dt); if (d < (e.npc ? 3.4 : 5)) hurt++; } if (hurt) { e.hp -= dt * hurt * (e.npc ? 1.6 : 1.3) * (e.kor ?? 1); if (random() < dt * 4) G.fx.spark(cx, 1.2, cz, '#ffb070', 5, 3, 0.15, 2, 0.4); }
  if (!barE || barE.ev !== e) barE = Object.assign(bar(e.npc ? e.npc.n : e.q.tas || 'Koruma Taşı', 100), { ev: e }); barE.hp = max(0, e.hp); G.bar = barE;
  if (e.hp <= 0) return fail(e.npc ? `${e.q.ad || 'Flint'} yaralandı, geri döndü` : e.q.tas ? `${e.q.tas} söndü` : 'Koruma taşı kırıldı'); if (near(cx, cz) > 34) return fail('Savunma alanından ayrıldın');
  if (e.t === 'defend') { if (!e.L.length && (e.gap -= dt) <= 0) { if (e.w >= e.q.waves.length) { const a = e.a; endEvent(); return count(a); } e.L = ring(e.q.waves[e.w], e.x, e.z, e.q.yc || 11, lvOf(e.q)); e.w++; e.gap = 3; UI.toast(`Dalga ${e.w} / ${e.q.waves.length}`); A.play('bigwarn'); } return; }
  // Eşlik: yol noktalarını izler, düşman yakınsa durur
  const n = e.npc, p = e.q.path[e.i]; n.busy = 0.3; if (e.L.length) { e.stop = 1; n.sp = 0; return; } if (!p) { const a = e.a; n.pos = [n.x, n.z]; endEvent(); return count(a); }
  const dx = p[0] - n.x, dz = p[1] - n.z, l = hypot(dx, dz); if (l < 0.8) { e.i++; if (e.amb < 3 && e.q.path[e.i]) { e.amb++; e.L = ring(e.q.foes, n.x, n.z, 9, lvOf(e.q)); UI.toast(e.q.ad ? `Pusu! ${e.q.ad} tehlikede` : 'Pusu! Flint\'i koru'); A.play('bigwarn'); } return; } if (near(n.x, n.z) > 9) { n.sp = 0; return; }
  n.sp = 3.4; const o = { x: n.x + dx / l * n.sp * dt, z: n.z + dz / l * n.sp * dt }; collide(o, 0.4); n.x = o.x; n.z = o.z; n.d = atan2(dx, dz); n.walk = (n.walk || 0) + dt * n.sp * 2.4; n.r.root.position.set(n.x, H(n.x, n.z), n.z);
}

// ---------- Etkileşim noktaları ----------
export function spots(t) {
  if (G.run) { if (G.run.chest) t(G.run.chest.x, G.run.chest.z, 'Ganimeti al', openChest, 0.4); return; }
  if (!V) t(portal.x, portal.z, 'Gölge Yarığı', () => (S().lvl < D.RIFT.need ? UI.toast(`Yarık ${D.RIFT.need}. seviyede açılır`) : UI.open('rift')), 0.8); t(...D.BOARD, 'İlan panosu', () => UI.open('board'), 0.4);
  for (const p of props) if (p.key) t(p.x, p.z, p.q.names ? `${p.q.names[p.i]}: ${p.q.label.toLocaleLowerCase('tr')}` : p.q.label, () => useProp(p), 0, 1.5); SV.spots(t);
  if (!G.ev) for (const a of active()) if (a.q.t === 'defend' && !a.s.ok && !!a.q.kita === !!V) t(...a.q.at, a.q.label || 'Savunmayı başlat', () => startDefend(a), 1, 1);
}
function useProp(p) {
  const a = active().find((o) => o.q.id === p.q.id), q = p.q; if (!a) return; if (['rescue', 'purify'].includes(q.t) && G.enemies.some((e) => e.st !== 'dead' && !e.c.still && e.k !== 'dummy' && hypot(e.x - p.x, e.z - p.z) < 7.5)) { A.play('no'); return UI.toast('Önce yakındaki düşmanları yen'); }
  if (q.gece && !night()) { A.play('no'); return UI.toast('İz gündüz okunmuyor. Ateş başında gece çökene kadar dinlenebilirsin', 4200); }
  if (q.t === 'order' && q.sira[a.s.n] !== p.i) { // yanlış sıra: baştan. Üç yanılmadan sonra sıradaki adı söyleriz
    a.s.y = (a.s.y || 0) + 1; a.s.n = 0; a.s.g = []; A.play('no'); G.fx.ring(p.x, p.z, 3, '#ff7a6a', 0.6); G.fx.spark(p.x, 1, p.z, '#ff7a6a', 20, 3, 0.16, 3, 0.6, 4); if (!G.ev && q.foes) G.ev = { t: 'ambush', q, L: ring(q.foes, p.x, p.z, 6, lvOf(q)) }; sync(); UI.quest(); save(); return UI.toast(a.s.y > 2 ? `İlk sırada: ${q.names[q.sira[0]]}` : 'Yanlış sıra. Sözü yeniden oku, baştan başla', 3800);
  }
  if (P.at) BN.off(); if (p.at) BN.untie(p.at); P.grab = 0.55; P.dir = atan2(p.x - P.x, p.z - P.z); a.s.g.push(p.i); unprop(p); A.play(q.t === 'gather' ? 'item' : 'rare'); G.fx.spark(p.x, 0.7, p.z, GLOW[p.kind], 26, 2.2, 0.16, 4, 0.8, 2); G.fx.ring(p.x, p.z, 2.4, GLOW[p.kind], 0.6); if (q.t === 'rescue') TR.kurtardi(); if (q.t === 'rescue') G.fx.text(p.x, 2, p.z, 'Kurtuldu!', '#8dff9a', 20);
  if (q.t === 'order') { if (a.s.y > 2 && a.s.n + 1 < q.n) UI.toast(`Sırada: ${q.names[q.sira[a.s.n + 1]]}`, 3400); else UI.toast(`${q.names[p.i]}: tamam`); }
  if (q.foes && !G.ev && q.t !== 'order' && (q.t !== 'track' || a.s.n + 1 >= q.n)) { G.ev = { t: 'ambush', q, L: ring(q.foesSon && a.s.n + 1 >= q.n ? q.foesSon : q.foes, p.x, p.z, 6, lvOf(q)) }; A.play('bigwarn'); } const sz = q.satir?.[a.s.n]; count(a); if (q.t === 'track') sync(); if (sz) UI.dialog([[KIM[q.prop] || 'Not', sz]]);
}
const KIM = { ...NESNE_AD, canses: 'Çanın izi', rota: 'Rota', mum2: 'Sönmüş mum', tuzkafes: 'Madenci', agli: 'Denizci', golgeci: 'Eski günden biri', ayna: 'Yansıman', track: 'İz', glyph: 'Mezar taşı', sayfa: 'Quill\'in yazısı', cocoon: 'Yolcu', dugum: 'Ağ düğümü', lamp: 'Fener', cage: 'Köylü', relic: 'Kanıt' };
// Görevin haritadaki hedefi. Uzaktayken köylünün evi hedeflenir ki yol her adımda baştan aranmasın
const atNpc = (k) => { const n = G.npcs.find((e) => e.k === k); if (!n) { const m = mainQ(); return m?.npc === k ? m.at : [0, 6]; } return n.away || !n.home || near(n.x, n.z) < 11 ? [n.x, n.z] : n.home; };
// Gece işi gündüz bekliyorsa yol en yakın ateş başına çıkar: orada geceye kadar dinlenilir
const ates = () => { let b = null, bd = 1e9; for (const [x, z] of G.cook || []) { const d = near(x, z); if (d < bd) { bd = d; b = [x, z + 1.7]; } } return b; };
export function targetOf(a) {
  if (!a) return null; const { q, s } = a; if (s.ok ? D.kitaOf(q.npc) !== V : !SE.burada(q)) return SE.gemiYeri(); if (s.ok) return atNpc(q.npc); if (q.gece && !night()) return ates() || q.at; if (q.ses) return SE.sesHedef(q, s); if (q.ayna && !(G.eski > 0)) return SE.enYakinAyna() || q.at; if (SV.benim(q)) return SV.hedef(q); if (q.t === 'order' && s.y > 2 && !G.ev) { const p = props.find((o) => o.q === q && o.i === q.sira[s.n]); if (p) return [p.x, p.z]; } if (G.ev?.npc && G.ev.q === q) return [G.ev.npc.x, G.ev.npc.z];
  if (q.t === 'courier') return atNpc(q.to); if (q.t === 'tame') { const w = BN.wildAt(); if (w) return [w.x, w.z]; } if (q.t === 'race') return BN.gateAt() || q.at; if (q.npc && a.main) return atNpc(q.npc);
  if (hasSpot(q)) { let b = q.at || q.pts[0], bd = 1e9; for (const p of props) if (p.q === q) { const d = near(p.x, p.z); if (d < bd) { bd = d; b = [p.x, p.z]; } } return b; }
  if (q.kill) { let b = q.at, bd = 1e9; for (const e of G.mobs) if (e.st !== 'dead' && !e.minion && D.sayilir(q.kill, e.k)) { const d = near(e.x, e.z), w = d - (e === G.tgt ? 6 : 0); if (w < bd) { bd = w; b = d < 9 || near(e.hx, e.hz) < 14 ? [e.x, e.z] : [e.hx, e.hz]; G.tgtN = e; } } G.tgt = G.tgtN; return b; }
  if (q.t === 'say') { const b = G.bk, g = G.gt; if (q.key === 'bsk' && b?.s) return [b.x, b.z]; if (q.key === 'gok' && g?.s) return [g.x, g.z]; if (q.key === 'dev' && G.dev?.s) return [G.dev.x, G.dev.z]; if (q.key === 'hzn') { const m = HZ.at(); return m ? [m.x, m.z] : q.at; } if (q.key === 'syf') return G.sayfaAt() || q.at; } return q.at;
}
export function goalText(a) { const { q, s } = a; if (s.ok ? D.kitaOf(q.npc) !== V : !SE.burada(q)) return `Gemiyle ${AD[1 - V]}'${V ? 'ya' : 'a'} geç`; if (s.ok) return `${D.adi(q.npc)} ile konuş`; if (q.gece && !night()) return `Yalnız gece yapılır. Ateş başında dinlen, geceyi bekle ${s.n}/${q.n}`; if (q.ses) return q.goal + SE.sesYazi(q, s) + ` ${s.n}/${q.n}`; if (q.ayna) return (G.eski > 0 ? `${q.goal}, ${Math.ceil(G.eski)} sn` : 'Eski günü görmek için bir aynaya dokun') + ` ${s.n}/${q.n}`; if (G.ev?.t === 'time' && G.ev.q === q) return `${q.goal}: ${Math.ceil(G.ev.left)} sn`; if (G.ev?.t === 'race') return `Kapı ${G.ev.i}/${G.ev.q.path.length - 1}, ${Math.ceil(G.ev.left)} sn`; if (SV.benim(q)) return SV.yazi(q); return q.goal + (q.n > 1 ? ` ${s.n}/${q.n}` : ''); }

// ---------- Günlük ilanlar ----------
const day = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
function make(i, seed, extra) {
  const r = (k) => { const x = sin(seed * 127.1 + i * 311.7 + k * 74.7) * 43758.5; return x - Math.floor(x); }, l = S().lvl; let c = D.CONTRACTS[extra ? (r(1) < 0.6 ? 0 : 4) : [0, 1 + (r(1) * 3 | 0), 4][i]]; if (c.t === 'big' && l < 6) c = D.CONTRACTS[4]; const n = c.n[0] + Math.round(r(2) * (c.n[1] - c.n[0])), o = { t: c.t, n, d: 0, lv: l, w: c.w * (extra ? 0.35 : 1.6), dust: extra ? 0 : 1 + (l > 12) }; if (n > 7) { o.n = Math.round(n * 1.4); }
  if (c.t === 'kill') { const L = D.CAMPS.filter((q) => Math.abs((q[1] + q[2]) / 2 - l) <= 2.5 || (l > 19 && q[1] > 15)).map((q) => q[0]), k = L[r(3) * L.length | 0] || 'boar'; o.k = k; o.name = c.name(D.ENEMIES[k].name); o.goal = `${D.ENEMIES[k].name} yen`; } else { o.name = c.name(); o.goal = c.goal; } return o;
}
export function contracts() { const s = S(), c = (s.ct ??= {}), d = day(); if (c.d !== d) { const seed = [...d].reduce((a, q) => a * 31 + q.charCodeAt(0) | 0, 7) % 9973; const E = c.L || [], al = E.filter((q) => !q.done && q.d >= q.n); Object.assign(c, { d, L: [0, 1, 2].map((i) => make(i, seed)), x: c.x || null, k: (c.k || 0) });
    // Dün bitirilip alınmamış ilanın ödülü yanmaz, kendiliğinden verilir
    for (const q of al) { s.stat.ctr = (s.stat.ctr || 0) + 1; pay(contractPay(q), 'Dünkü ilanın ödülü'); IT.ilan(); } if (al.length && E.every((q) => q.done || q.d >= q.n)) give(gift(3), { odul: 1 }); } c.L.forEach((q, i) => { if (!q.d && !q.done && S().lvl > q.lv + 2) c.L[i] = make(i, 31 * S().lvl + i); }); if (c.x && !c.x.d && S().lvl > c.x.lv + 2) c.x = null; c.x ??= make(5, (c.k = (c.k || 0) + 1), true); return [...c.L, c.x]; }
function bump(t, k) { for (const c of contracts()) if (!c.done && c.t === t && (!c.k || c.k === k) && c.d < c.n && ++c.d >= c.n) { UI.toast(`İlan tamamlandı: ${c.name}`, 3000); UI.sync(); } }
export const contractPay = (c) => D.questPay({ lv: S().lvl, w: c.w, iron: 2, dust: c.dust });
export function claimContract(i) { const s = S(), c = contracts()[i]; if (!c || c.done || c.d < c.n) return; c.done = 1; s.stat.ctr = (s.stat.ctr || 0) + 1; pay(contractPay(c), 'İlan ödülü'); IT.ilan(); if (i === 3) s.ct.x = null; else if (s.ct.L.every((q) => q.done)) { give(gift(3), { odul: 1 }); UI.toast('Günün üç ilanı da bitti: ek ganimet!', 3600); } contracts(); UI.sync(); save(); }

// ---------- Başarımlar ----------
export const achN = (a) => { const s = S(); return min(a[4], a[3] === 'shr' ? s.shr.length : a[3] === 'kills' ? s.kills : a[3] === 'rift' ? s.rift : s.stat[a[3]] || 0); };
export const achReady = () => D.ACHS.filter((a) => !S().ach.includes(a[0]) && achN(a) >= a[4]);
export function claimAch(id) { const a = D.ACHS.find((q) => q[0] === id), s = S(); if (!a || s.ach.includes(id) || achN(a) < a[4]) return; s.ach.push(id); s.dust += a[6]; s.title = a[5]; A.play('quest'); UI.banner(a[1], `Yeni unvan: ${a[5]}, +${a[6]} toz`); UI.sync(); save(); }

// ---------- Yarık zindanı ----------
export const riftInfo = (t) => ({ lvl: D.RIFT.lvl(t), mod: D.RIFT.mods[(t - 1) % D.RIFT.mods.length], boss: D.RIFT.bosses[(t - 1) % D.RIFT.bosses.length], set: D.RIFT.sets[(t * 3) % D.RIFT.sets.length] });
/** tl: kaç tılsım yakıldı (0-3). Her tılsım yarığı sertleştirir, ganimeti büyütür */
export function enterRift(t, tl = 0) {
  if (G.ev) return UI.toast('Önce süren görevi bitir'); clearField(); const [x, z] = D.ISLE; G.run = { t, w: 0, gap: 2, L: [], t0: S().time, ...riftInfo(t), tl }; travelTo(x, z + 5); UI.banner(`Yarık, ${t}. kademe`, `Seviye ${G.run.lvl}. ${G.run.mod[1]}`); A.play('portal');
}
const WAVES = 4;
function odalar(r, x, z, opt) { const W = r.q.waves; if (r.w >= W.length) { r.chest = prop('reward', x, z); G.fx.ring(x, z, 5, '#ffe08a', 0.9); UI.banner(`${r.q.yer} sustu`, 'Ganimetini al'); A.play('quest'); return; } r.L = ring(W[r.w], x, z, 9.5, r.lvl, opt); r.w++; r.gap = 2.4; UI.toast(`Oda ${r.w} / ${W.length}`); A.play('bigwarn'); UI.quest(); }
function runUpd(dt) {
  const r = G.run; if (r.av) return AV.adim(dt); if (P.state === 'dead' || r.chest) return; r.L = r.L.filter((m) => m.st !== 'dead'); for (const m of r.L) m.aggro = max(m.aggro || 0, 2); if (r.L.length || (r.gap -= dt) > 0) return; const [x, z] = D.ISLE, m = r.mod[2], tl = r.tl || 0, opt = { run: 1, spM: m.sp, hpM: (m.hp || 1) * (1 + 0.22 * tl), dmgM: (m.dmg || 1) * (1 + 0.1 * tl) };
  if (r.q) return odalar(r, x, z, opt);
  if (r.w > WAVES) { r.chest = prop('reward', x, z); G.fx.ring(x, z, 5, '#c08aff', 0.9); UI.banner('Yarık temizlendi', 'Ganimetini al'); A.play('quest'); const s = S(); s.stat.riftN = (s.stat.riftN || 0) + 1; r.first = r.t > s.rift; s.rift = max(s.rift, r.t); return; }
  if (r.w === WAVES) { r.L = ring([r.boss, 1], x, z, 7, r.lvl, opt); if (tl) LN.ekle(r.L[0], LN.sec(tl, true)); UI.toast('Yarığın efendisi geliyor!'); } else { const n = 4 + (r.w > 1) + (m.n || 0), h = Math.ceil(n * 0.6); r.L = ring([r.set[0], h, r.set[1], n - h], x, z, 10, r.lvl, opt); for (let i = 0; i < tl; i++) LN.ekle(r.L[i], LN.sec(1)); UI.toast(`Dalga ${r.w + 1} / ${WAVES}`); } r.w++; r.gap = 2.2; A.play('bigwarn'); UI.quest();
}
function openChest() {
  if (G.run.av) { const r = G.run; unprop(r.chest); r.chest = null; AV.sandik(r); leaveRift(); UI.sync(); return save(); }
  if (G.run.q) { const r = G.run; unprop(r.chest); r.chest = null; SV.odul(r); leaveRift(); GK.enkazOdul(r.q); const a = active().find((o) => o.q === r.q); if (a) count(a); UI.sync(); return save(); }
  const r = G.run, s = S(), l = r.lvl, fast = s.time - r.t0 < 150; unprop(r.chest); r.chest = null; G.run = null; const tl = r.tl || 0, w = (1 + 0.2 * tl) * (0.1 + 0.012 * min(10, r.t)) * (r.first ? 2 : 1) * (fast ? 1.25 : 1);
  pay({ ...D.questPay({ lv: min(D.CAP, max(1, min(l, s.lvl + 2))), w }), iron: 2 + (r.t >> 1), dust: 1 + (r.t >> 1) + (r.first ? 2 : 0) }, r.first ? `${r.t}. kademe ilk kez geçildi` : `${r.t}. kademe`, fast ? ' (hızlı geçiş)' : '');
  for (let i = 0; i < 1 + (r.first ? 1 : 0) + (r.t > 9); i++) give(mint(roll(i ? r.set[i % 2] : r.boss, 1.6 + r.t * 0.12), l, i ? 1 : 2, i ? 0 : tl), { odul: 1 }); s.rune += 1 + (r.t >> 2) + tl; if (l >= 14 && random() < 0.35 * tl) ZN.ekle('kivilcim', tl); leaveRift(); UI.sync(); save();
}
// Yarıda bırakılan yarığın yaratıkları dünyada kalmaz
const dagit = (r) => { for (const m of r?.L || []) if (m.st !== 'dead') { m.st = 'dead'; m.t = 9; } };
export function leaveRift() { const r = G.run; if (r?.chest) unprop(r.chest); dagit(r); G.run = null; clearField(); if (r?.av) travelTo(...r.don); else if (r?.q) travelTo(r.q.at[0], r.q.at[1] + 2.5); else travelTo(portal.x - 0.5, portal.z + 2.6); A.play('portal'); UI.quest(); }
/** Ödül almadan çıkış: takılan ya da vazgeçen oyuncu ölmek zorunda kalmaz */
export function birakRift() { if (!G.run || G.paused || P.state === 'dead') return; UI.dialog([], (v) => { if (v === 0 && G.run) leaveRift(); }, { kim: 'Sen', soru: G.run.chest ? 'Sandığı almadan çıkılsın mı?' : 'Buradan ödülsüz çıkılsın mı? Baştan girmen gerekir.', a: 'Çık', b: 'Kal' }); }
export function reset() { if (G.run?.chest) unprop(G.run.chest); dagit(G.run); G.run = null; if (G.ev) { const w = G.ev.ward; if (w) unprop(w); } G.ev = null; barE = null; soylenecek = null; { const q = bekleyenKarar(); if (q) soylenecek = { q, t: 2.2 }; } GK.sifirla(); }
