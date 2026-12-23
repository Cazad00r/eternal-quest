// Gök taşı: arada bir gökten yanan bir taş düşer. Taş parçalanana kadar çevresine yaratık çağırır, içinden değerli ganimet çıkar.
import * as T from '../vendor/three.module.min.js';
import * as D from './data.js';
import { merge } from './geo.js';
import { propMat } from './models.js';
import { H, blocked, glowSprite, roadDist, terrain, zoneAt } from './world.js';
import { mint, roll } from './esya.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import * as QS from './quest.js';
import { G, guardian, spill, save } from './game.js';

const { hypot, sin, cos, random, max, min } = Math, rnd = (a, b) => a + random() * (b - a);
const LIFE = 270, FALL = 3.4; let scene, ball, next = 200;
// e: taşın kendisi; s: 0 yok, 1 düşüyor, 2 yerde
export const gt = { s: 0, t: 0, x: 0, z: 0, l: 1, k: 'wolf', e: null };
export function init(sc) {
  scene = sc; ball = new T.Group(); const m = new T.Mesh(merge([['ball', [0.8, 14], '#ff7a2a', [0, 0, 0], [0, 0, 0], [1, 1, 1], 1.8], ...Array.from({ length: 11 }, (_, i) => { const t = 1 - 2 * (i + 0.5) / 11, a = i * 2.4, q = Math.sqrt(1 - t * t); return ['rock', [0.42, i, 1], '#4a3a36', [q * cos(a) * 0.68, t * 0.68, q * sin(a) * 0.68]]; })]), propMat), g = glowSprite('#ff8a3a', 7), h = glowSprite('#ffe0a0', 3.4); g.material.opacity = h.material.opacity = 1; ball.add(m, g, h); ball.visible = false; scene.add(ball);
}
export const reset = () => { gt.s = 0; gt.e = null; next = 200; if (ball) ball.visible = false; };
const busy = () => G.run || G.bk?.s || G.dev?.s || G.ev || G.big || G.S.lvl < 4 || G.P.state === 'dead' || G.P.fish || hypot(G.P.x, G.P.z) < 30;
// Oyuncunun yürüyerek yetişeceği uzaklıkta, boş ve düz bir yer
function place() {
  const P = G.P; for (let n = 0; n < 90; n++) {
    const a = rnd(0, 6.283), r = rnd(17, 34), x = P.x + cos(a) * r, z = P.z + sin(a) * r; if (blocked(x, z, 2.4) || hypot(x, z) < 38 || roadDist(x, z) < 3 || Math.abs(x) > 205 || Math.abs(z) > 205 || D.STONES.some((q) => hypot(x - q[1], z - q[2]) < 12) || D.ELITES.some((q) => hypot(x - q[2], z - q[3]) < 20) || hypot(x - D.ARENA[0], z - D.ARENA[1]) < 26 || hypot(x - D.CHIEF[1], z - D.CHIEF[2]) < 22) continue;
    if (hypot(terrain(x + 1, z) - terrain(x - 1, z), terrain(x, z + 1) - terrain(x, z - 1)) > 0.9 || terrain(x, z) < -0.3) continue; return [x, z];
  } return null;
}
export function fall(p = place()) {
  if (!p) { next = 30; return; } const [x, z] = p, C = [...D.CAMPS].sort((a, b) => hypot(a[4] - x, a[5] - z) - hypot(b[4] - x, b[5] - z)), c = C[0], l = max(c[2] + 1, min(G.S.lvl, c[2] + 6)); Object.assign(gt, { s: 1, t: 0, x, z, l: G.S.dark ? max(l, G.S.lvl) : l, k: c[0], e: null }); ball.visible = true;
  UI.banner('Gök taşı düşüyor', `${zoneAt(x, z).name}. Parçala, içindekini al`); A.play('ulti', x, z); G.fx.warn({ kind: 'circle', x, z, r: 3.2, dur: FALL });
}
function land() {
  const { x, z, l, k } = gt, fx = G.fx, d = hypot(G.P.x - x, G.P.z - z); gt.s = 2; gt.t = 0; ball.visible = false; G.shake = max(G.shake, 0.75 * max(0, 1 - d / 40)); A.play('slam', x, z);
  fx.ring(x, z, 9, '#ff9a4a', 0.9); fx.ring(x, z, 5, '#ffe0a0', 0.6); fx.flash(x, 1.4, z, '#ffb060', 6); fx.scar(x, z, 4.6, 60); fx.spark(x, 0.6, z, '#ff8a3a', 60, 7, 0.24, 6, 1.1, 8); fx.spark(x, 0.4, z, '#b9a37c', 20, 5, 0.3, 2, 0.8, 3);
  if (d < 3.4) G.hurt?.(G.P.max * 0.18, x, z, null, 'fire');
  gt.e = guardian('goktas', l, x, z, { mob: k, dir: 0, gok: 1, th: [0.85, 0.65, 0.45, 0.25] });
}
// Taş parçalandı: içindekiler saçılır
export function broken(e) {
  const S = G.S, l = e.lvl, it = [mint(roll(e.mob, 2.8), l, 2)]; if (random() < 0.5) it.push(mint(roll(e.mob, 2), l, 2)); const rune = 2 + (random() < 0.5), dust = 1 + (l > 9), iron = 3 + (l >> 2); S.rune += rune; S.dust += dust; S.iron += iron; S.stat.gok = (S.stat.gok || 0) + 1;
  spill(e.x, e.z, it, Math.round((40 + 26 * l) * rnd(0.9, 1.2))); [[`+${rune} efsun taşı`, '#7fe8d8'], [`+${dust} toz`, '#d9b8ff'], [`+${iron} demir`, '#c8d2dc']].forEach(([a, c], i) => G.fx.text(e.x, 1.8 + i * 0.5, e.z, a, c, 16)); G.fx.flash(e.x, 1.2, e.z, '#ffd08a', 4); gt.s = 0; gt.e = null; next = rnd(420, 660); A.play('rare'); UI.sync(); QS.did('gok'); save();
}
export function update(dt) {
  if (G.mode !== 'play' || G.paused) return; const fx = G.fx;
  if (!gt.s) { if (busy()) return; if ((next -= dt) <= 0) fall(); return; } gt.t += dt;
  if (gt.s === 1) { const k = min(1, gt.t / FALL), q = 1 - k; ball.position.set(gt.x + q * 26, H(gt.x, gt.z) + 0.6 + q * 34, gt.z - q * 16); ball.rotation.x += dt * 5; ball.rotation.z += dt * 3; if (random() < dt * 40) { const p = ball.position, y = p.y - H(p.x, p.z); fx.spark(p.x, y, p.z, '#ff9a4a', 2, 1.4, 0.34, 1, 0.7, 0); fx.puff(p.x, y, p.z, '#4a3f3a', 1, 1.6, 0.4, 0.3, 1.2, 0.35); } if (k >= 1) land(); return; }
  const e = gt.e; if (e.rig && e.st !== 'dead' && random() < dt * 9) fx.spark(e.x + rnd(-0.9, 0.9), rnd(0.3, 2), e.z + rnd(-0.9, 0.9), '#ff9a4a', 1, 0.4, 0.18, 1.6, 0.9, -0.6);
  // Süre dolunca taş söner; dövüş sürüyorsa bekler
  if (gt.t > LIFE && e.st !== 'dead' && e.aggro <= 0) { fx.puff(e.x, 1, e.z, '#5a5450', 8, 2.4, 1, 0.8, 1.6); e.st = 'dead'; e.t = 9; e.gok = 2; UI.toast('Gök taşı soğudu ve ufalandı'); gt.s = 0; gt.e = null; next = rnd(300, 480); }
}
