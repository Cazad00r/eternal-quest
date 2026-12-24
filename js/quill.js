// Altıncı Bekçi Quill: sekizinci bölümde tepelerdeki kampında, dokuzuncudan sonra köyde durur. Modeli yalnız ona sıra gelince iner.
import { V } from './yer.js';
import * as D from './data.js';
import { H, QKAMP, blocked, collide } from './world.js';
import { ISKELE } from './bolum2.js';
import { makeHero, initRig, pose, settle } from './models.js';
import { dye } from './salon.js';
import { tut } from './tavir.js';
import { heroGait } from './anim.js';
import { tip } from './silah.js';
import { G, needLook } from './game.js';

const { sin, atan2, hypot, max, min, exp } = Math, IZ = (id) => D.QUESTS.findIndex((q) => q.id === id), EQ = { weapon: 'yol_hanceri', chest: 'avci_zirhi', boots: 'iz_botu', head: null };
let n = null, scene, yuk = null, T0 = 0;
export const init = (sc) => { scene = sc; };
// Oyuncunun seçtiği savaşçıya benzemesin
const yuz = () => (G.S.look === 'izci' ? 'bozkirok' : 'izci'); let secili = '';
export const burada = () => !!n && G.npcs.includes(n);
/** Hikâyenin bugünkü yerine göre Quill'i getirir ya da kaldırır */
export function yerles() {
  if (V) return;
  const q = G.S.q, a = IZ('k8_iz'), b = IZ('k8_quill'), c = IZ('k9_plan'), i = n ? G.npcs.indexOf(n) : -1;
  if (q >= a && (!n || secili !== yuz()) && !yuk) { const k = yuz(); yuk = needLook(k).then(() => { if (n) { scene.remove(n.r.root); const j = G.npcs.indexOf(n); if (j >= 0) G.npcs.splice(j, 1); } const r = initRig(makeHero(k)); dye(r, 4); r.dress(EQ); r.root.traverse((o) => { if (o.isMesh) o.castShadow = true; }); r.root.visible = false; scene.add(r.root); secili = k; const v = D.NPCS.find((e) => e[0] === 'quill'); n = { k: 'quill', n: v[1], x: v[2], z: v[3], d: v[4], r, kendi: true, m: 0 }; yuk = null; yerles(); }, () => { setTimeout(() => { yuk = null; yerles(); }, 4000); }); return; }
  if (!n) return; if (q < b) { if (i >= 0) G.npcs.splice(i, 1); n.r.root.visible = false; return; }
  const v = D.NPCS.find((e) => e[0] === 'quill'), s = IZ('s_sefer'), o = q === s || (q > s && q <= s + 1 && hypot(G.P.x - n.x, G.P.z - n.z) < 30) ? { x: ISKELE[0] - 1.2, z: ISKELE[1] + 0.9, d: 1.6 } : q < c ? { x: QKAMP[0], z: QKAMP[1], d: 0.8 } : { x: v[2], z: v[3], d: v[4] }; if (blocked(o.x, o.z, 0.4)) collide(o, 0.5); Object.assign(n, o, { hd: o.d }); n.home = [n.x, n.z, n.d]; if (i < 0) G.npcs.push(n);
}
export function update(dt) {
  if (!burada()) return; const P = G.P, r = n.r, d = hypot(P.x - n.x, P.z - n.z), on = hypot(n.x - G.cx, n.z - G.cz) < 34; r.root.visible = on; if (!on) return; T0 += dt;
  const yakin = d < 4.5, h = yakin ? atan2(P.x - n.x, P.z - n.z) : n.hd; n.d += atan2(sin(h - n.d), Math.cos(h - n.d)) * min(1, dt * 5); const g = heroGait(r, 0, 0, T0, 1, 0), p = { ...g.p, ...g.legs }; tut(r, tip(EQ.weapon), p, 0, 0, 0, T0);
  if (yakin) Object.assign(p, { armL: [-0.7 + 0.16 * sin(T0 * 2.1), 0, 0.3], foreL: [-1.1 + 0.2 * sin(T0 * 2.7)], head: [0.04 * sin(T0 * 3), 0.1 * sin(T0 * 1.3)] });
  else { const w = max(0, sin(T0 * 0.4)); Object.assign(p, { armL: [-0.95, -0.35, 0.15], foreL: [-1.15], armR: [-0.95 + 0.05 * sin(T0 * 9) * w, 0.25, -0.1], foreR: [-1.1 + 0.08 * sin(T0 * 11) * w], head: [0.34, 0.05 * sin(T0 * 0.8)] }); } // defterine yazar
  pose(r, p, 1 - exp(-10 * dt)); settle(r); r.body.position.y += g.up; r.root.position.set(n.x, H(n.x, n.z), n.z); r.root.rotation.y = n.d;
}
