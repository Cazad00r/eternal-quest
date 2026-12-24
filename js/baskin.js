// Gece baskını: gece çökünce köyün yakınında bir gölge kapısı açılır. Yanına giden oyuncu üç dalgayı ve öncüyü yenerse kapı çöker, ganimet saçılır.
// Kapıya kimse gitmezse nöbetçiler onu gün doğarken kapatır; köy zarar görmez.
import { V } from './yer.js';
import * as T from '../vendor/three.module.min.js';
import * as D from './data.js';
import { merge } from './geo.js';
import { propMat } from './models.js';
import { H, blocked, glowSprite, terrain } from './world.js';
import { mint, roll } from './esya.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import * as QS from './quest.js';
import { G, spill, save } from './game.js';

const { hypot, sin, cos, random, max, min } = Math, rnd = (a, b) => a + random() * (b - a);
// Seviye | dalgalardaki yaratıklar | öncü
const SETS = [[4, ['wolf', 'bandit'], 'bandit'], [8, ['skel', 'bandit', 'skelm'], 'skel'], [13, ['skel', 'imp', 'skelm'], 'drowned'], [18, ['shadow', 'imp', 'skelm'], 'shadow'], [99, ['shadow', 'drowned', 'witch'], 'shadow']];
const WAVES = 3, FAR = 30; let gate, parts, done = false;
// s: 0 yok, 1 kapı açık, 2 dövüş
export const bk = { s: 0, t: 0, x: 0, z: 0, w: 0, gap: 0, L: [], lvl: 1, set: null };
export function init(sc) {
  gate = new T.Group(); const m = new T.Mesh(merge([['tor', [1.5, 0.16, 26], '#2b2036', [0, 1.7, 0], [0, 0, 0], [0.8, 1.12, 1]], ['ball', [1.36, 18], '#0b0612', [0, 1.7, 0], [0, 0, 0], [0.82, 1.14, 0.08]],
    ...Array.from({ length: 9 }, (_, i) => { const a = i / 9 * 6.283; return ['gem', [0.2 + (i % 3) * 0.07], '#a65cff', [cos(a) * 1.24, 1.7 + sin(a) * 1.72, 0], [0, 0, a - 1.57], [0.6, 1.7, 0.6], 1.7]; }), ...[0, 1, 2, 3, 4, 5].map((i) => ['rock', [0.34 + (i % 2) * 0.12, i, 1], '#3b3344', [cos(i * 1.05) * 1.5, 0.08, sin(i * 1.05) * 0.9]])]), propMat);
  parts = [glowSprite('#8a3cff', 6.5), glowSprite('#d9b0ff', 2.6)]; parts.forEach((g) => (g.position.y = 1.7)); m.castShadow = true; gate.add(m, ...parts); gate.visible = false; sc.add(gate);
}
export function reset() { bk.s = 0; bk.L = []; done = G.gok?.n > 0.8; if (gate) gate.visible = false; }
const busy = () => V || G.run || G.dev?.s || G.ev || G.big || G.S.lvl < 4 || G.P.state === 'dead' || G.tut;
// Köyün dışında, düz ve boş bir yer
function place() {
  for (let n = 0; n < 160; n++) {
    const a = rnd(0, 6.283), r = rnd(33, 44), x = cos(a) * r, z = sin(a) * r; if (blocked(x, z, 2.6) || terrain(x, z) < -0.2 || hypot(terrain(x + 1.5, z) - terrain(x - 1.5, z), terrain(x, z + 1.5) - terrain(x, z - 1.5)) > 0.8 || D.CAMPS.some((c) => hypot(c[4] - x, c[5] - z) < 11)) continue;
    let free = 0; for (let i = 0; i < 8; i++) if (!blocked(x + cos(i * 0.785) * 7, z + sin(i * 0.785) * 7, 0.9)) free++; if (free > 5) return [x, z];
  } return null;
}
export function open(p = place()) {
  if (!p) return false; const l = G.S.lvl; Object.assign(bk, { s: 1, t: 0, x: p[0], z: p[1], w: 0, gap: 1.4, L: [], lvl: l, set: SETS.find((q) => l <= q[0]) }); gate.position.set(p[0], H(...p), p[1]); gate.rotation.y = 0.22; gate.visible = true; done = true;
  UI.banner('Gece baskını', 'Köyün yakınında gölge kapısı açıldı'); UI.toast('Pembe işareti izle, kapıyı gün doğmadan kapat'); A.play('bigwarn'); return true;
}
function shut(msg) { for (const m of bk.L) if (m.st !== 'dead') { G.fx.puff(m.x, 1, m.z, '#6a4a8a', 6, 1.6, 0.8, 0.6, 1.1); m.st = 'dead'; m.t = 1; } bk.L = []; bk.s = 0; gate.visible = false; G.fx.spark(bk.x, 1.7, bk.z, '#b06cff', 40, 5, 0.22, 3, 0.9, 2); if (msg) UI.toast(msg); UI.quest(); }
function wave() {
  const [, L, B] = bk.set, last = bk.w === WAVES, n = last ? 2 : min(7, 3 + bk.w + (bk.lvl > 9) + (bk.lvl > 15)); bk.L = [];
  const put = (k, l, o) => { let a = rnd(0, 6.283), t = 0; while (blocked(bk.x + cos(a) * 4, bk.z + sin(a) * 4, 0.9) && t++ < 14) a += 0.5; bk.L.push(G.spawn(k, max(1, l), bk.x + cos(a) * 4, bk.z + sin(a) * 4, o)); };
  for (let i = 0; i < n; i++) put(L[(i + bk.w) % L.length], bk.lvl - 1); if (last) put(B, bk.lvl + 1, { sc: 1.35, hpM: 4.5, dmgM: 1.25 });
  bk.w++; bk.gap = 2.4; A.play('bigwarn'); G.fx.ring(bk.x, bk.z, 6, '#a65cff', 0.7); last ? UI.banner('Baskının öncüsü', 'Onu yen, kapı kapansın') : UI.toast(`Baskın dalgası ${bk.w} / ${WAVES}`);
}
function win() {
  const S = G.S, l = bk.lvl, rune = 2, dust = 1 + (l > 9), k = bk.set[2]; S.stat.bsk = (S.stat.bsk || 0) + 1; S.rune += rune; S.dust += dust;
  const it = [mint(roll(k, 2.4), l, 2)]; if (random() < 0.4) it.push(mint(roll(k, 1.8), l, 1)); shut(); spill(bk.x, bk.z, it, Math.round((30 + 22 * l) * rnd(0.9, 1.2)));
  [[`+${rune} efsun taşı`, '#7fe8d8'], [`+${dust} toz`, '#d9b8ff']].forEach(([a, c], i) => G.fx.text(bk.x, 1.8 + i * 0.5, bk.z, a, c, 16)); G.fx.ring(bk.x, bk.z, 9, '#d9b0ff', 0.9); G.fx.flash(bk.x, 1.6, bk.z, '#c08aff', 5); UI.banner('Kapı kapandı', 'Köy bu gece rahat uyuyacak'); A.play('quest'); UI.sync(); QS.did('bsk'); save();
}
export function update(dt) {
  if (G.mode !== 'play' || G.paused) return; const n = G.gok?.n ?? 0, P = G.P;
  if (!bk.s) { if (n < 0.5) done = false; else if (!done && n > 0.95 && !busy() && !G.gt?.s && !open()) done = true; return; }
  bk.t += dt; if (G.run) return shut(); const d = hypot(P.x - bk.x, P.z - bk.z), y = 0.5 + 0.12 * sin(G.time * 3); parts[0].material.opacity = y; parts[1].material.opacity = y + 0.2;
  gate.visible = d < 60; if (d < 40 && random() < dt * 14) { const a = rnd(0, 6.283); G.fx.spark(bk.x + cos(a) * 1.3, 1.7 + sin(a) * 1.6, bk.z, '#b06cff', 1, 0.5, 0.18, 1, 0.9, -0.4); }
  if (bk.s === 1) { if (n < 0.5) return shut('Gün doğdu, nöbetçiler gölge kapısını kapattı'); if (d < 11 && !G.ev && P.state !== 'dead') { bk.s = 2; UI.quest(); } return; }
  if (P.state === 'dead' || d > FAR) return shut(P.state === 'dead' ? '' : 'Uzaklaştın, kapıyı nöbetçiler kapattı');
  bk.L = bk.L.filter((m) => m.st !== 'dead'); for (const m of bk.L) m.aggro = max(m.aggro || 0, 2);
  if (!bk.L.length && (bk.gap -= dt) <= 0) bk.w > WAVES ? win() : wave();
}
