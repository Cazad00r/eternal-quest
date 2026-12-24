// Yol karşılaşmaları: yolun kenarında başı dertte biri çıkar. Yol kesenlerden kurtarılan tüccar ya da iksir bekleyen yaralı yolcu.
import { V } from './yer.js';
import * as TR from './tarih.js';
import * as T from '../vendor/three.module.min.js';
import * as D from './data.js';
import { merge } from './geo.js';
import { makeNpc } from './mobs.js';
import { initRig, pose, propMat, settle } from './models.js';
import { H, blocked, collide, roadDist, terrain } from './world.js';
import { heroGait, pace } from './anim.js';
import { mint, roll } from './esya.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import * as HZ from './hazine.js';
import { G, gainXp, save, spawnMinion, spill } from './game.js';
import { kese } from './denge.js';

const { hypot, sin, cos, atan2, random, max, min, exp, PI } = Math, rnd = (a, b) => a + random() * (b - a), pick = (L) => L[(random() * L.length) | 0];
// s: 0 yok, 1 yardım bekliyor, 2 kurtuldu, 3 yoluna gidiyor
export const yl = { s: 0, k: 0, x: 0, z: 0, t: 0, L: [], h: null };
const WHO = V ? [['Tüccar Wren', 'otto'], ['Yolcu Sela', 'nell']] : [['Tüccar Chapman', 'silahci'], ['Yolcu Laurel', 'ada']], folk = []; let cart, next = 150, last = 1;
const SAY = [['İmdat! Yol kesiciler!', 'Mallarımı alıyorlar!', 'Kimse yok mu?'], ['Ah... bacağım...', 'Bir yudum iksir... lütfen.', 'Yürüyemiyorum.']];
const THX = [['Canımı da malımı da kurtardın!', 'Şunu al, itiraz istemem.'], ['Sızısı geçti! Eline sağlık.', 'Bunu yolda bulmuştum, sende kalsın.']];
export function init(sc) {
  for (const [n, k] of WHO) { const r = initRig(makeNpc(k)); r.root.visible = false; r.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); sc.add(r.root); folk.push({ name: n, r, x: 0, z: 0, dir: 0, m: 0, walk: 0, msg: '', msgT: 0 }); }
  const w = '#7d5a36', d = '#5c4026', wheel = (x) => [['tor', [0.42, 0.055, 22], '#4a3420', [x, 0.44, 0], [0, PI / 2, 0]], ['cyl', [0.09, 0.09, 0.14, 10], '#3a2a1a', [x, 0.44, 0], [0, 0, PI / 2]], ...[0, 0.785, 1.571, 2.356].map((a) => ['box', [0.04, 0.8, 0.05], '#5a4028', [x, 0.44, 0], [a, 0, 0]])];
  const m = new T.Mesh(merge([...wheel(-0.68), ...wheel(0.68), ['box', [1.16, 0.09, 1.9], w, [0, 0.66, 0]], ['box', [0.07, 0.42, 1.9], d, [-0.58, 0.88, 0]], ['box', [0.07, 0.42, 1.9], d, [0.58, 0.88, 0]], ['box', [1.16, 0.42, 0.07], d, [0, 0.88, -0.93]], ['cyl', [0.04, 0.05, 1.7, 8], w, [-0.42, 0.5, 1.65], [1.35, 0, 0]], ['cyl', [0.04, 0.05, 1.7, 8], w, [0.42, 0.5, 1.65], [1.35, 0, 0]],
    ['ball', [0.34, 14], '#b79a68', [-0.22, 1.02, -0.5], [0, 0, 0], [1, 1.1, 1]], ['ball', [0.32, 14], '#a88957', [0.26, 1, -0.3], [0, 0, 0], [1, 1.15, 0.95]], ['box', [0.5, 0.42, 0.46], '#6d4c2c', [-0.16, 0.93, 0.32], [0, 0.2, 0]], ['box', [0.54, 0.05, 0.5], '#8c6a40', [-0.16, 1.15, 0.32], [0, 0.2, 0]], ['cyl', [0.09, 0.09, 1.02, 12], '#9c3b30', [0.32, 0.86, 0.45], [1.5, 0.2, 0]], ['cyl', [0.09, 0.09, 1, 12], '#35608a', [0.16, 1.24, 0.3], [1.55, -0.35, 0]]]), propMat);
  m.castShadow = m.receiveShadow = true; cart = m; cart.visible = false; sc.add(cart);
}
const hide = () => { for (const h of folk) h.r.root.visible = false; if (cart) cart.visible = false; };
export function reset() { yl.s = 0; yl.L.length = 0; yl.h = null; next = 150; hide(); }
const busy = () => G.run || G.tut || G.ev || G.big || G.bk?.s || G.dev?.s || G.gt?.s === 1 || G.dig || G.S.lvl < 2 || G.P.state === 'dead' || G.P.fish || hypot(G.P.x, G.P.z) < 40;
// Oyuncunun önünde, yolun hemen kenarında açık bir yer
function place() {
  const P = G.P; for (let n = 0; n < 160; n++) {
    const a = P.dir + rnd(-1.3, 1.3), r = rnd(19, 27), x = P.x + sin(a) * r, z = P.z + cos(a) * r, d = roadDist(x, z);
    if (d < 1.8 || d > 4.5 || blocked(x, z, 2) || hypot(x, z) < 50 || terrain(x, z) < 0.05 || D.CAMPS.some((c) => hypot(c[4] - x, c[5] - z) < c[6] + 9) || D.SHRINES.some((s) => hypot(s[0] - x, s[1] - z) < 7) || D.ELITES.some((e) => hypot(e[2] - x, e[3] - z) < 20) || hypot(D.CHIEF[1] - x, D.CHIEF[2] - z) < 24 || G.npcs.some((q) => hypot(q.x - x, q.z - z) < 10) || S().sc.L.some((c) => hypot(c.x - x, c.z - z) < 8)) continue;
    if (hypot(terrain(x + 1, z) - terrain(x - 1, z), terrain(x, z + 1) - terrain(x, z - 1)) > 0.6) continue; return [x, z];
  } return null;
}
const S = () => G.S, say = (a, t = 3.2) => { yl.h.msg = a; yl.h.msgT = t; };
export function open(k = 1 - last, p = place()) {
  if (!p) { next = 12; return false; } const [x, z] = p, h = folk[k]; last = k; Object.assign(yl, { s: 1, k, x, z, t: 0, L: [], h, say: 0, near: 0, dark: S().dark }); Object.assign(h, { x, z, dir: atan2(G.P.x - x, G.P.z - z), m: 0, msgT: 0 }); h.r.root.visible = true;
  if (k === 0) {
    const a = rnd(0, 6.28); cart.position.set(x + sin(a) * 1.9, H(x + sin(a) * 1.9, z + cos(a) * 1.9), z + cos(a) * 1.9); cart.rotation.y = a + 1.2; cart.visible = true; const l = S().lvl, n = l < 6 ? 2 : 3;
    for (let i = 0; i < n; i++) { const b = a + 2 + i * 1.15, e = spawnMinion(V ? 'korsan' : i === 2 ? 'archer' : 'bandit', max(1, l - (l < 5 ? 1 : 0)), x + sin(b) * 2.7, z + cos(b) * 2.7, { aggro: 0, vy: 0, y: 0 }); e.dir = b + PI; e.yol = 1; yl.L.push(e); }
  }
  return true;
}
function thank() {
  const { k, h } = yl, s = S(), l = s.lvl; yl.s = 2; yl.t = 0; yl.giv = 0; say(THX[k][0], 3); A.play('quest'); s.stat.yol = (s.stat.yol || 0) + 1; TR.kurtardi(); const xp = Math.round(D.mobXp('wolf', l) * (k ? 3 : 4)); gainXp(xp); G.fx.text(h.x, 2.6, h.z, `+${xp} DP`, '#b8a0ff', 16);
}
// Teşekkürün ardından armağan
function gift() {
  const { k, h } = yl, s = S(), l = s.lvl; yl.giv = 1; say(THX[k][1], 3.4); const gold = kese(l, (k ? 6 : 12) * rnd(0.9, 1.2)), it = k ? [] : [mint(roll(l < 5 ? 'wolf' : l < 9 ? 'guard' : l < 14 ? 'skel' : 'iceg', 2), l, 1)];
    spill(h.x, h.z, it, gold); if (k && !(random() < 0.4 && l > 3 && HZ.give(h.x, h.z))) { s.rune++; G.fx.text(h.x, 2.2, h.z, '+1 efsun taşı', '#7fe8d8', 16); } A.play('coin'); UI.sync(); save();
}
export function spots(t) {
  if (yl.s !== 1 || yl.k !== 1) return; t(yl.x, yl.z, S().potions > 0 ? 'İksir ver' : 'İksirin yok', () => { if (S().potions < 1) return A.play('no'); S().potions--; G.P.grab = 0.55; A.play('potion'); G.fx.ring(yl.x, yl.z, 2, '#7dff9a', 0.7); UI.sync(); thank(); });
}
const end = (w) => { yl.s = 0; yl.h = null; yl.L.length = 0; next = w; hide(); };
export function update(dt) {
  if (G.mode !== 'play') return; if (!yl.s) { if ((next -= dt) > 0) return; if (busy() || roadDist(G.P.x, G.P.z) > 13 || !open()) next = 6; return; }
  if (G.run || S().dark !== yl.dark) return end(200); const h = yl.h, P = G.P, d = hypot(P.x - h.x, P.z - h.z); yl.t += dt; h.msgT -= dt;
  if (d > 62) return end(rnd(120, 200));
  if (yl.s === 1) {
    if (d < 23 && (yl.say -= dt) <= 0) { yl.say = rnd(5, 7.5); say(pick(SAY[yl.k])); if (!yl.near) { yl.near = 1; UI.toast(yl.k ? 'Yolun kenarında biri yaralı yatıyor' : 'Bir tüccar yol kesicilerin elinde'); } }
    if (yl.k === 0) { const L = yl.L.filter((e) => e.st !== 'dead' && e.rig); if (!L.length) { if (yl.L.some((e) => e.hp <= 0)) thank(); else end(90); } else for (const e of L) if (e.st === 'idle' && d < 11) e.aggro = 7; }
  } else if (yl.s === 2 && yl.t > 1.5 && !yl.giv) gift(); else if (yl.s === 2 && yl.t > 7) { yl.s = 3; yl.t = 0; const a = atan2(h.x - P.x, h.z - P.z); yl.wx = h.x + sin(a) * 60; yl.wz = h.z + cos(a) * 60; say('Yolun açık olsun!', 2.6); }
  if (yl.s === 3) { h.dir += atan2(sin(atan2(yl.wx - h.x, yl.wz - h.z) - h.dir), cos(atan2(yl.wx - h.x, yl.wz - h.z) - h.dir)) * min(1, dt * 4); h.x += sin(h.dir) * 2.3 * dt; h.z += cos(h.dir) * 2.3 * dt; collide(h, 0.45); if (yl.t > 26 || d > 27) return end(rnd(260, 420)); }
  const r = h.r, v = d < (G.fr ? 46 : 32); r.root.visible = v; if (!v) return; const w = yl.s === 3 ? 0.62 : 0; h.m += (w - h.m) * min(1, dt * 6); h.walk += h.m > 0.05 ? dt * pace(2.3) : 0; if (yl.s === 2) h.dir += atan2(sin(atan2(P.x - h.x, P.z - h.z) - h.dir), cos(atan2(P.x - h.x, P.z - h.z) - h.dir)) * min(1, dt * 5);
  const g = heroGait(r, h.walk, h.m, G.time, 1 - h.m), p = { ...g.p, ...g.legs }, q = sin(G.time * 11) * 0.05;
  if (yl.s === 1 && yl.k === 0) Object.assign(p, { torso: [0.45 + q, 0], head: [0.3, q], armR: [-2.3, 0, -0.5], foreR: [-1.5], armL: [-2.3, 0, 0.5], foreL: [-1.5], legR: [-0.55], shinR: [0.95], legL: [-0.4], shinL: [0.8], phi: null });
  else if (yl.s === 1) Object.assign(p, { torso: [0.35 + sin(G.time * 1.6) * 0.04, 0], head: [0.25, 0.15], armR: [-0.7, 0, -0.1], foreR: [-0.7], armL: [-0.95, 0, 0.1], foreL: [-0.5], legR: [-1.42], shinR: [1.5], legL: [0.22], shinL: [1.72], phi: null });
  else if (yl.s === 2 && yl.t < 2.6) Object.assign(p, { armR: [-2.5, 0, -0.35 - 0.25 * sin(G.time * 9)], foreR: [-0.5], head: [-0.1] });
  const k = 1 - exp(-10 * dt); pose(r, p, k); settle(r); r.root.position.set(h.x, H(h.x, h.z), h.z); r.root.rotation.y = h.dir;
}
