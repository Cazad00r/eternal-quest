// Maden damarları: bölgeye göre değişen beş cevher taşı. Kazma ustalığı arttıkça değerli damarlar açılır; kazılan damar bir süre sonra yenilenir.
// Kayıt: S.mdn { x kazma ustalığı puanı, t { damar: yeniden dolacağı oyun zamanı } }
import * as T from '../vendor/three.module.min.js';
import { V } from './yer.js';
import * as D from './data.js';
import * as DG from './denge.js';
import { merge } from './geo.js';
import { elMat, propMat } from './models.js';
import { H, blocked, glowSprite, roadDist, solid, terrain, zoneAt } from './world.js';
import * as OC from './ocak.js';
import * as IT from './itibar.js';
import * as ZN from './zanaat.js';
import { RUH } from './malzeme.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import { G, save, spawnMinion } from './game.js';

const { hypot, abs, sin, cos, atan2, random, min, max } = Math, VUR = 0.87, HAK = 3, DOL = 600, GOR = 46;
// Bölge: [damar sayısı, kademeler]
const BOLGE = V ? { cayir: [14, [0, 1, 2, 3]], kiyi: [12, [1, 2, 3, 3]], sazlik: [10, [3, 2, 3, 0]], cam: [12, [3, 4, 4]], asili: [12, [4, 3, 4]], fener: [11, [4]] }
  : { orman: [13, [0]], cayir: [7, [0]], kurt: [9, [0, 0, 1]], gol: [6, [0, 1]], goblin: [8, [0, 0, 1]], mantar: [7, [1, 0, 1]], mezar: [7, [1]], orumcek: [8, [1, 2, 1]], kaya: [11, [1, 2, 1]], tapinak: [8, [2, 1]], bog: [8, [2, 1]], buz: [11, [3, 1, 3, 2]], kul: [12, [2, 3, 2]] };
const TAS = ['#6e675f', '#7d838a', '#3d2f2c', '#4a5468', '#2e2642'], DAM = [['#b9805a', 0.8], ['#eaf4ff', 1.1], ['#ff7a2a', 1.8], ['#a8ccff', 1.7], ['#d2a0ff', 1.9]];
export const L = []; let pick, elde = null;
const kod = (d) => (V ? 'v' : 'a') + d.i;

export function init(sc) {
  let s = V ? 7177 : 4241; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, say = {}; const Q = [...D.QUESTS, ...D.SIDES].filter((q) => !!q.kita === !!V).flatMap((q) => [...(q.pts || []), ...(q.path || []), ...(q.at ? [q.at] : [])]);
  for (let n = 0; n < 14000; n++) {
    const x = (R() - 0.5) * 416, z = (R() - 0.5) * 416, u = R(); if (hypot(x, z) < 34 || blocked(x, z, 1.5) || terrain(x, z) < 0.1) continue; const b = zoneAt(x, z).id, q = BOLGE[b]; if (!q || (say[b] || 0) >= q[0]) continue;
    if (roadDist(x, z) < 3.6 || hypot(terrain(x + 1, z) - terrain(x - 1, z), terrain(x, z + 1) - terrain(x, z - 1)) > 0.85 || L.some((d) => hypot(d.x - x, d.z - z) < 15) || D.SHRINES.some((e) => hypot(x - e[0], z - e[1]) < 8) || D.ELITES.some((e) => hypot(x - e[2], z - e[3]) < 9) || D.STONES.some((e) => hypot(x - e[1], z - e[2]) < 7) || D.RIFTS.some((e) => hypot(x - e[1], z - e[2]) < 7) || hypot(x - D.ARENA[0], z - D.ARENA[1]) < 25 || hypot(x - D.CHIEF[1], z - D.CHIEF[2]) < 9 || Q.some((e) => hypot(x - e[0], z - e[1]) < 5)) continue;
    say[b] = (say[b] || 0) + 1; L.push({ i: L.length, x, z, t: q[1][(say[b] - 1) % q[1].length], r: u * 6.28, k: 0.95 + u * 0.35, n: HAK });
  }
  const tas = TAS.map((c) => merge([['rock', [0.72, 3], c, [0, 0.3, 0], [0.2, 0.4, 0], [1.15, 0.95, 1]], ['rock', [0.45, 7], c, [0.72, 0.16, 0.2], [0, 1, 0.2]], ['rock', [0.38, 5], c, [-0.62, 0.12, 0.34], [0.3, 0.2, 0]], ['rock', [0.4, 9], c, [-0.1, 0.72, -0.16], [0.5, 0, 0.3]]]));
  const dam = DAM.map(([c, p]) => merge([[0.3, 0.62, 0.5, 0.17], [-0.24, 0.42, 0.6, 0.15], [0.02, 1.0, 0.12, 0.16], [0.62, 0.46, 0.3, 0.12], [-0.6, 0.62, 0.05, 0.14], [0.86, 0.36, 0.42, 0.09], [-0.7, 0.32, 0.52, 0.1], [0.4, 0.86, -0.32, 0.13], [-0.3, 0.8, -0.5, 0.13]].map(([x, y, z, r], i) => ['gem', [r], c, [x, y, z], [x * 1.4 + 0.2, i, -z], [0.75, 1.55, 0.75], p])));
  for (const d of L) { const g = new T.Group(), a = new T.Mesh(tas[d.t], propMat), b = new T.Mesh(dam[d.t], propMat), y = d.t > 1 ? glowSprite(DAM[d.t][0], 2.6) : null; a.castShadow = a.receiveShadow = true; g.add(a, b); if (y) { y.position.y = 0.7; y.material.opacity = 0.32; g.add(y); } g.position.set(d.x, H(d.x, d.z) - 0.05, d.z); g.rotation.y = d.r; g.scale.setScalar(d.k); g.visible = false; sc.add(g); Object.assign(d, { g, b, y }); solid(d.x, d.z, 0.8 * d.k); }
  pick = new T.Group(); pick.add(new T.Mesh(merge([['cyl', [0.026, 0.032, 1.3, 8], '#7a5230', [0, 0, 0.19], [1.571, 0, 0]], ['cyl', [0.05, 0.05, 0.13, 8], '#4c535b', [0, 0, 0.82], [1.571, 0, 0]], ['cone', [0.052, 0.36, 6], '#9aa4ae', [0, 0.2, 0.8], [-0.24, 0, 0], 1, 0.6], ['cone', [0.052, 0.36, 6], '#9aa4ae', [0, -0.2, 0.8], [3.38, 0, 0], 1, 0.6]]), elMat)); pick.visible = false;
}
export const usta = () => DG.kazSv(G.S.mdn.x), usPay = () => { const l = usta(), a = DG.kazX(l), b = DG.kazX(l + 1); return l > 19 ? 1 : (G.S.mdn.x - a) / (b - a); };
export const dolu = (d) => !(G.S.mdn.t[kod(d)] > G.S.time);
export const acik = (t) => usta() >= DG.MADEN[t].us;
/** Bu cevherin en yakın dolu damarı; hepsi boşsa en yakını */
export function yakin(t) { const P = G.P; let b = null, bs = 1e9; for (const d of L) if (d.t === t) { const v = hypot(d.x - P.x, d.z - P.z) + (dolu(d) ? 0 : 1000); if (v < bs) { bs = v; b = d; } } return b; }
export const nerede = (t) => [...new Set(L.filter((d) => d.t === t).map((d) => zoneAt(d.x, d.z).name))];
export function reset() { G.dig = null; for (const d of L) d.n = HAK; const t = G.S.mdn.t; for (const k in t) if (!(t[k] > G.S.time)) delete t[k]; }

let yak = null, ck = 0;
export function spots(t) {
  if (G.run || !yak || G.dig) return; const d = yak, m = DG.MADEN[d.t];
  t(d.x, d.z, acik(d.t) ? `Kaz: ${OC.adi(d.t)}` : `${m.ad}: ${m.us}. kazma ustalığı gerekir`, () => { if (!acik(d.t)) { A.play('no'); return UI.toast(`Bu damar için ${m.us}. kazma ustalığı gerekir. Daha yumuşak damarları kaz`); } const P = G.P; G.auto = null; G.dig = { t: 0, mad: d, x: P.x, z: P.z, n: 0 }; P.dir = atan2(d.x - P.x, d.z - P.z); }, 0.8 * d.k);
}
// Ayakta, iki elle: kazma ağır kalkar, damara hızla iner. İniş anı vur() ile aynıdır
export function pose(p, t) { const u = (t / VUR) % 1, k = u < 0.12 ? 0 : u < 0.62 ? (1 - cos((u - 0.12) / 0.5 * Math.PI)) / 2 : u < 0.76 ? 1 : 1 - ((u - 0.76) / 0.24) ** 2; Object.assign(p, { torso: [0.5 - 0.62 * k, 0.12 + 0.2 * k], head: [0.05 + 0.25 * k], armR: [-0.85 - 1.55 * k, -0.2, 0], foreR: [-0.35 - 0.85 * k], weapon: [1.75 - 0.75 * k], armL: [-0.95 - 1.35 * k, -0.6, 0], foreL: [-0.55 - 0.75 * k], legR: [-0.5], shinR: [0.55], legL: [0.35], shinL: [0.35] }); }
function kazma(on) { const w = G.P.rig?.weapon; if (on === !!elde && (!on || elde === w)) return; if (elde) { elde.scale.setScalar(1); pick.visible = false; elde = null; } if (on && w && !G.P.fish) { w.add(pick); pick.visible = true; w.scale.setScalar(0.001); elde = w; } }
function vur(d) {
  const S = G.S, l = usta(), fx = G.fx; let n = 1 + (random() < 0.3 + l * 0.03) + (random() < l * 0.012) + IT.cevher(d.x, d.z); OC.cevherEkle(d.t, n); S.mdn.x += n * (1 + d.t); S.stat.cev = (S.stat.cev || 0) + n;
  A.play('kaz', d.x, d.z); A.hit('stone', d.x, d.z, false, 0); fx.spark(d.x, 0.8, d.z, DAM[d.t][0], 14, 3, 0.13, 3, 0.5, 9); fx.spark(d.x, 0.5, d.z, TAS[d.t], 9, 2.4, 0.18, 2.6, 0.6, 9); fx.text(d.x, 1.7, d.z, `+${n} ${OC.adi(d.t)}`, D.MATS[DG.cevher(d.t)] ? DG.MADEN[d.t].c : '#c8d2dc', 16);
  const u = usta(); if (u > l) { const a = DG.MADEN.find((m) => m.us === u); A.play('level'); UI.banner(`Kazma ustalığı ${u}`, a ? `Artık ${a.ad} damarlarını kazabilirsin` : 'Damarlardan daha çok cevher çıkıyor'); }
  if (--d.n <= 0) {
    d.n = HAK; S.mdn.t[kod(d)] = S.time + DOL; G.dig = null; yak = null; fx.puff(d.x, 0.5, d.z, '#8a8076', 6, 1.4, 0.7, 0.5, 1.1);
    if (S.lvl > 3 && random() < 0.05 + d.t * 0.008) { const k = Object.keys(RUH), t = `tas_${k[random() * k.length | 0]}1`; ZN.ekle(t); fx.text(d.x, 2.3, d.z, `+1 ${D.MATS[t].name}`, D.MATS[t].c, 18); A.play('rare'); }
    // Kazmanın sesi bazen yakındaki yaratıkları çeker
    if (random() < 0.07) { const C = [...D.CAMPS].sort((a, b) => hypot(a[4] - d.x, a[5] - d.z) - hypot(b[4] - d.x, b[5] - d.z))[0], a0 = random() * 6; UI.banner('Kazma sesi duyuldu', 'Damarın çevresinde yaşayanlar geldi'); for (let j = 0; j < 2; j++) spawnMinion(C[0], max(1, min(C[2], S.lvl + 1)), d.x + cos(a0 + j * 2.4) * 4.6, d.z + sin(a0 + j * 2.4) * 4.6); }
  } UI.sync(); save();
}
export function update(dt) {
  const P = G.P, g = G.dig; kazma(!!g);
  if (g?.mad) { g.t += dt; if (P.state !== 'idle' || hypot(P.x - g.x, P.z - g.z) > 0.7 || P.at || G.run) { G.dig = null; return; } if ((g.t / VUR | 0) > g.n) { g.n++; vur(g.mad); } return; }
  if ((ck -= dt) > 0) return; ck = 0.3; yak = null; let bd = 5; for (const d of L) { const r = hypot(d.x - P.x, d.z - P.z), v = r < GOR && !G.run; d.g.visible = v; if (!v) continue; const f = dolu(d); d.b.visible = f; if (d.y) d.y.visible = f; if (f && r < bd) { bd = r; yak = d; } }
}
