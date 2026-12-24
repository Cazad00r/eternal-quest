// Yaşayan köy: herkesin kendi işi ve durakları vardır. Borin gerçekten parça döver, köylüler çevrelerinde dolaşır,
// tavuklar yemlenir, atlar ahırda oyalanır. Oyuncu yaklaşınca işini bırakıp ona dönerler.
import { V } from './yer.js';
import * as T from '../vendor/three.module.min.js';
import { G } from './game.js';
import { H, collide } from './world.js';
import { gait, cadence } from './anim.js';
import { pose, propMat, instMat, charMat, settle } from './models.js';
import { MAKE } from './mobs.js';
import { merge, Buf } from './geo.js';
import { itemBuf } from './gear.js';
import { ITEMS } from './data.js';
import { SMITH, STABLE, SHOP, ENCH, HERB, wheelParts } from './koy.js';
import * as A from './audio.js';

const { sin, cos, PI, min, max, abs, hypot, atan2, exp, random, floor } = Math, rnd = (a, b) => a + random() * (b - a), pick = (L) => L[random() * L.length | 0];
const angD = (a, b) => { let d = (a - b) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; };

// ---------- Duruşlar ----------
// (s: yavaş salınım, t: zaman) -> eklem açıları. Asa taşıyanlarda sağ kol sabittir
const POSE = {
  idle: (s, t) => ({ armR: [-0.12, 0, -0.14], armL: [-0.12, 0, 0.14], torso: [0.02 + s * 0.015, sin(t * 0.4) * 0.07], head: [0, sin(t * 0.45) * 0.4] }),
  staff: (s, t) => ({ armR: [-0.65 + s * 0.04, 0, -0.14], weapon: [0.65], armL: [-0.35 + sin(t * 0.7) * 0.25, 0.2, 0.2], foreL: [-0.9 + sin(t * 0.7) * 0.4], head: [-0.05 + sin(t * 0.4) * 0.12, sin(t * 0.5) * 0.3] }),
  read: (s, t) => ({ armR: [-0.65, 0, -0.14], weapon: [0.65], armL: [-0.95, -0.55, 0], foreL: [-1.15 + s * 0.05], torso: [0.1 + s * 0.02], head: [0.28 + s * 0.03, sin(t * 0.25) * 0.12] }),
  look: (s, t) => ({ armR: [-0.65, 0, -0.14], weapon: [0.65], armL: [-1.9, -0.35, 0.1], foreL: [-1.35], torso: [-0.05, sin(t * 0.35) * 0.25], head: [-0.22, sin(t * 0.35) * 0.35] }),
  mix: (s, t) => ({ armR: [-0.95 + sin(t * 3) * 0.08, 0.35 + cos(t * 3) * 0.12, -0.05], foreR: [-0.95], armL: [-0.8, -0.35, 0.05], foreL: [-1.1], torso: [0.14], head: [0.28 + s * 0.03, sin(t * 0.4) * 0.12] }),
  pick: (s, t) => ({ torso: [0.85 + sin(t * 1.3) * 0.06], head: [0.1], armR: [-1.1 + sin(t * 2.4) * 0.22, 0.1, -0.05], foreR: [-0.25], armL: [-0.8 + cos(t * 2.4) * 0.18, 0, 0.12], foreL: [-0.4], legR: [-0.5, 0, -0.06], shinR: [0.75], legL: [-0.15, 0, 0.08], shinL: [0.55], by: -0.12 }),
  water: (s, t) => { const q = sin(t * 1.7); return { armR: [-1.25 + q * 0.4, 0.15, 0], foreR: [-0.7 - q * 0.35], armL: [-1.25 - q * 0.4, -0.15, 0], foreL: [-0.7 + q * 0.35], torso: [0.12 + q * 0.04], head: [0.22] }; },
  hoe: (s, t) => ({ armR: [-0.85 + sin(t * 2.2) * 0.3, 0.3, -0.05], foreR: [-0.55], armL: [-0.7 + sin(t * 2.2) * 0.3, -0.35, 0.05], foreL: [-0.75], torso: [0.3 + sin(t * 2.2) * 0.07, sin(t * 2.2) * 0.22], head: [0.12], legR: [0.18], legL: [-0.22], shinL: [0.2] }),
  guard: (s, t) => ({ armR: [-0.1, 0, -0.35], foreR: [-1.2], armL: [-0.25 - max(0, sin(t * 0.5)) * 1.5, -0.2, 0.15], foreL: [-0.5 - max(0, sin(t * 0.5)) * 1.1], torso: [0, sin(t * 0.35) * 0.18], head: [-0.05, sin(t * 0.35) * 0.45], legR: [0.05, 0, -0.1], legL: [-0.12, 0, 0.1] }),
  bow: (s, t) => { const c = (t * 0.28) % 1, q = c < 0.55 ? min(1, c / 0.4) : c < 0.6 ? 1 - (c - 0.55) * 20 : 0; return { armL: [-1.5, 0.1, 0.1], foreL: [-0.08], armR: [-1.45, -0.2 - q * 0.45, -0.15 - q * 0.45], foreR: [-0.5 - q * 1.35], torso: [0, -0.55], head: [0, 0.5], legR: [0.18, 0, -0.1], legL: [-0.2, 0, 0.1] }; },
  fish: (s, t) => { const c = (t * 0.16) % 1, q = c < 0.08 ? sin(c / 0.08 * PI) : 0; return { armR: [-1.05 - q * 1.4, 0.15, -0.05], foreR: [-0.5], armL: [-0.95 - q, -0.4, 0.05], foreL: [-0.75], torso: [0.08 - q * 0.25], head: [0.12, sin(t * 0.3) * 0.15] }; },
  offer: (s, t) => ({ armR: [-0.55 + sin(t * 1.1) * 0.35, 0, -0.3], foreR: [-0.95 + sin(t * 1.1) * 0.25], armL: [-0.5, -0.15, 0.25], foreL: [-0.9], torso: [0.05, sin(t * 0.55) * 0.18], head: [0, sin(t * 0.55) * 0.35] }),
  polish: (s, t) => ({ armR: [-1.05, 0.45 + sin(t * 5) * 0.22, 0], foreR: [-0.85], armL: [-0.95, -0.4, 0], foreL: [-1], torso: [0.18], head: [0.3] }),
  arms: (s, t) => ({ armR: [-0.62, 0.55, -0.05], foreR: [-1.45], armL: [-0.7, -0.6, 0.05], foreL: [-1.5], torso: [-0.03 + s * 0.02], head: [0, sin(t * 0.4) * 0.5], legR: [0.04, 0, -0.1], legL: [-0.06, 0, 0.1] }),
  cast: (s, t) => ({ armR: [-1.35 + sin(t * 1.2) * 0.2, 0.2, -0.35], foreR: [-0.6 + sin(t * 1.9) * 0.25], armL: [-1.35 + sin(t * 1.2 + 1) * 0.2, -0.2, 0.35], foreL: [-0.6 + cos(t * 1.9) * 0.25], torso: [-0.04 + s * 0.03], head: [-0.12 + sin(t * 0.8) * 0.06] }),
  brush: (s, t) => ({ armR: [-1.45 + sin(t * 2.6) * 0.28, 0.1, -0.1], foreR: [-0.35], armL: [-1.1, -0.1, 0.15], foreL: [-0.5], torso: [0.08, sin(t * 2.6) * 0.08], head: [0.05, 0.1] }),
  fork: (s, t) => { const q = sin(t * 1.9); return { armR: [-0.9 + q * 0.45, 0.3, -0.05], foreR: [-0.6], armL: [-0.75 + q * 0.45, -0.3, 0.05], foreL: [-0.8], torso: [0.32 - q * 0.22, q * 0.25], head: [0.08], legR: [0.2], legL: [-0.25], shinL: [0.2] }; },
};
const TALKP = (n, s, t) => ({ armR: [n.staff ? -0.65 : -0.35 + sin(t * 2.1) * 0.22, 0, -0.16], weapon: [n.k === USTA || n.k === 'silahci' ? 0 : 0.65], armL: [-0.5 + sin(t * 1.7) * 0.25, 0, 0.18], foreL: [-0.85 + sin(t * 2.3) * 0.25], torso: [0.02 + s * 0.02, sin(t * 0.8) * 0.06], head: [sin(t * 2.4) * 0.07, sin(t * 0.7) * 0.1] });
const BASE = { legR: [0.03, 0, -0.05], legL: [-0.05, 0, 0.05], shinR: [0.06], shinL: [0.08], foreR: [-0.35], foreL: [-0.4] };

// ---------- Duraklar ----------
// [x, z, bakış yönü, duruş, en az, en çok saniye]
const [hx, hz] = HERB, [ex, ez] = ENCH, [sx, sz] = STABLE;
const USTA = V ? 'otto' : 'borin', ROUTE = {
  elara: [[-3.6, -4.8, 0.4, 'staff', 10, 18], [-1.9, -1.4, 0.2, 'read', 8, 14], [-1.4, 4.6, 0.1, 'look', 6, 10], [-6.4, -1.2, 0.8, 'staff', 7, 12]],
  mira: [[hx + 0.35, hz + 0.95, PI + 0.35, 'mix', 12, 20], [-7.4, 3.8, 0.6, 'idle', 5, 9], [-7.6, 7.4, -1.2, 'pick', 6, 9], [1.1, 1.2, 1.9, 'water', 6, 9], [-11.2, 0.4, -2.2, 'pick', 5, 8]],
  can: [[4.8, 8.4, -2.6, 'guard', 8, 14], [6.3, 12.7, 1.95, 'bow', 11, 18], [2.4, 12, 0, 'guard', 6, 10], [9.6, 10.4, 1.2, 'idle', 3, 5]],
  ada: [[13.6, 16.6, 0.9, 'hoe', 8, 14], [14.6, 21.5, 1.4, 'hoe', 8, 14], [14.4, 26, 1.6, 'pick', 6, 10], [15.8, 13.2, -2.4, 'look2', 5, 8], [11, 14.4, -2.4, 'idle', 5, 9]],
  deniz: [[-103.5, 48, 1.9, 'fish', 14, 24], [-101.6, 50.6, 0.6, 'idle', 6, 10], [-105.8, 47.4, 3, 'fish', 12, 20]],
  sarp: [[-129, 154, 0.6, 'read', 10, 18], [-126.6, 156.6, 0.2, 'staff', 6, 10], [-131.8, 155.4, -0.6, 'look', 6, 10]],
  silahci: [[SHOP.silah[0] + 0.1, SHOP.silah[1] - 0.55, 0.1, 'offer', 9, 15], [SHOP.silah[0] - 1, SHOP.silah[1] - 0.55, 0.3, 'polish', 7, 12], [SHOP.silah[0] - 0.6, SHOP.silah[1] + 1.7, 0.2, 'arms', 6, 10]],
  zirhci: [[SHOP.zirh[0], SHOP.zirh[1] - 0.55, 0.05, 'offer', 9, 15], [SHOP.zirh[0] + 0.95, SHOP.zirh[1] - 0.55, -0.2, 'polish', 7, 12], [SHOP.zirh[0] + 1, SHOP.zirh[1] + 1.7, -0.3, 'arms', 6, 10]],
  efsuncu: [[ex + 1.25, ez + 0.7, -2.1, 'cast', 10, 18], [ex + 2.4, ez + 2.8, 0.7, 'arms', 6, 10], [ex - 1.2, ez + 0.9, 2.2, 'cast', 8, 14]],
  seyis: [[sx - 0.9, sz + 2.5, 2.6, 'brush', 9, 15], [sx - 3.6, sz + 0.9, -2, 'fork', 7, 12], [sx - 3.2, sz + 3.4, -0.6, 'arms', 6, 10], [sx + 3.3, sz + 3.4, 1.6, 'water', 5, 8]],
};
if (V) Object.assign(ROUTE, { greta: ROUTE.mira, hugo: ROUTE.efsuncu, corvin: [[2.6, -9.6, 0.15, 'arms', 12, 20], [0.2, 3.4, 0.4, 'guard', 6, 10], [3.6, 23.2, 0, 'look2', 8, 14]], maeve: [[-16.6, -9.4, 0.9, 'arms', 12, 20], [-16.2, -6.4, 2.2, 'idle', 6, 10], [-17.6, 2.6, 1.2, 'guard', 6, 10]], nell: [[-7.6, 11.6, 2.2, 'pick', 8, 14], [-10.4, 17.4, 0.2, 'arms', 6, 10], [-4.6, 15.2, 0.6, 'idle', 5, 9]], isolde: [[150, 92, -2.2, 'idle', 20, 30]] });
POSE.look2 = (s, t) => ({ ...POSE.look(s, t), armR: [-0.1, 0, -0.3], foreR: [-1.1], weapon: undefined });
const STAFF = new Set(['elara', 'sarp']);

// ---------- Yürüme ----------
function walk(n, tx, tz, dt, sp = 1.35) {
  const dx = tx - n.x, dz = tz - n.z, l = hypot(dx, dz); if (l < 0.12 || (l < 0.5 && (n.k === USTA || n.stuck > 0.15))) { n.stuck = 0; const q = min(1, dt * 6); n.x += dx * q; n.z += dz * q; return true; }
  const a = atan2(dx, dz) + (n.side || 0), v = min(sp, l * 4 + 0.3), o = { x: n.x + sin(a) * v * dt, z: n.z + cos(a) * v * dt }; collide(o, 0.32);
  const mv = hypot(o.x - n.x, o.z - n.z); n.stuck = mv < v * dt * 0.35 ? (n.stuck || 0) + dt : max(0, (n.stuck || 0) - dt * 2); if (n.stuck > 0.35) { n.side = (n.sgn ??= random() < 0.5 ? 1 : -1) * 1.15; n.sideT = 0.9; } if ((n.sideT = (n.sideT || 0) - dt) <= 0) n.side = 0; if (n.stuck > 3) { n.stuck = 0; n.sgn = -n.sgn; return null; }
  n.x = o.x; n.z = o.z; n.d = a; n.wv = dt > 0 ? mv / dt : 0; return false;
}
const near = (n, r) => hypot(G.P.x - n.x, G.P.z - n.z) < r;

// Sahnenin tek seferlik kurulumu
let scene, fx, wheel, wheelV = 0, items = {}, cur = null, shelf = [], birds, hens = [], horses = [], book;
const matOf = () => { const m = charMat(); return m; };
const M4 = new T.Matrix4(), N3 = new T.Matrix3(), VV = new T.Vector3(), QQ = new T.Quaternion(), EE = new T.Euler();
const put = (B, b, p, r = [0, 0, 0], s = 1) => { M4.compose(new T.Vector3(...p), QQ.setFromEuler(EE.set(...r)), new T.Vector3(s, s, s)); N3.getNormalMatrix(M4); const o = B.p.length / 3; for (let i = 0; i < b.p.length; i += 3) { VV.fromArray(b.p, i).applyMatrix4(M4); B.p.push(VV.x, VV.y, VV.z); VV.fromArray(b.n, i).applyMatrix3(N3).normalize(); B.n.push(VV.x, VV.y, VV.z); } for (const v of b.c) B.c.push(v); for (const v of b.k) B.k.push(v); for (const v of b.i) B.i.push(o + v); };
const buf = (id) => itemBuf(id, ITEMS[id].slot)[0];
// Borin'in dövdüğü parçalar: [tampon, örs üstündeki dönüş, ölçek]
const KAZMA = () => merge([['cyl', [0.022, 0.026, 0.78, 8], '#7a5230', [0, 0, 0.1], [1.571, 0, 0]], ['cone', [0.045, 0.42, 7], '#9aa4b0', [0.2, 0, 0.46], [0, 0.25, -1.571], [1, 1, 0.7], 1], ['cone', [0.045, 0.42, 7], '#9aa4b0', [-0.2, 0, 0.46], [0, -0.25, 1.571], [1, 1, 0.7], 1], ['box', [0.12, 0.08, 0.1], '#7a8594', [0, 0, 0.46], [0, 0, 0], 1, 1]]);
const WORK = { kilic: ['demir_kilic', [0, 1.571, 1.571], 1], balta: ['savas_baltasi', [0, 1.571, 1.571], 1], kalkan: ['yuvarlak_kalkan', [0, 0, 1.571], 0.9], migfer: ['zincir_baslik', [0, 0, 0], 0.95], kazma: [null, [0, 1.571, 0], 1], topuz: ['topuz', [0, 1.571, 1.571], 1] };
export function init(sc) {
  scene = sc; fx = G.fx; wheel = new T.Mesh(merge(wheelParts), propMat); wheel.position.set(SMITH.wheel[0], H(...SMITH.wheel) + 0.86, SMITH.wheel[1]); wheel.castShadow = true; scene.add(wheel);
  for (const k in WORK) { const [id, , s] = WORK[k], m = matOf(); let g; if (id) { const b = buf(id); b.sk = true; g = b.geo(); g.computeBoundingBox(); const c = g.boundingBox.getCenter(new T.Vector3()); g.translate(-c.x, -c.y, -c.z); } else { g = KAZMA(); g.translate(0, 0, -0.2); } const o = new T.Mesh(g, id ? m : new T.MeshLambertMaterial({ vertexColors: true })); o.scale.setScalar(s); o.castShadow = true; o.visible = false; scene.add(o); items[k] = o; }
  // Tezgâhlardaki mallar
  const lay = (at, a, L) => { const B = new Buf(); B.sk = true; for (const [id, p, r, s] of L) put(B, buf(id), p, r, s); const o = new T.Mesh(B.geo(), matOf()); o.position.set(at[0], H(...at), at[1]); o.rotation.y = a; o.castShadow = true; scene.add(o); G.W().cells.push([o, at[0], at[1], 2]); };
  lay(SHOP.silah, 0.12, [['demir_kilic', [-1.25, 1.0, 0.45], [0, 2.7, 1.571]], ['eski_kilic', [-0.55, 1.0, 0.55], [0, 2.85, 1.571]], ['savas_baltasi', [0.15, 1.0, 0.5], [0, 2.8, 1.571]], ['topuz', [0.8, 1.02, 0.5], [0, 3, 1.571]], ['tahta_kalkan', [1.2, 1.75, -1.08], [0, -1.571, 0], 0.9], ['demir_kilic', [-1.1, 2.05, -1.1], [1.571, 0, 0]], ['savas_baltasi', [-0.5, 2.05, -1.1], [1.571, 0, 0]], ['topuz', [0.1, 2.05, -1.1], [1.571, 0, 0]]]);
  lay(SHOP.zirh, 0.05, [['zincir_baslik', [-1.05, 0.86, 0.2], [0, 0.3, 0]], ['deri_baslik', [-0.4, 0.86, 0.2], [0, -0.2, 0]], ['yol_botu', [0.35, 1.36, 0.2], [0, 0.3, 0], 1], ['yuvarlak_kalkan', [1.05, 1.2, 0.05], [0.3, -1.571, 0], 0.85], ['tahta_kalkan', [-1.05, 1.75, -1.08], [0, -1.571, 0], 0.9], ['yuvarlak_kalkan', [0, 1.75, -1.08], [0, -1.571, 0], 0.9], ['tahta_kalkan', [1.05, 1.75, -1.08], [0, -1.571, 0], 0.9]]);
  // Tavuklar tek çizimde
  const hen = merge([['ball', [0.17, 12], '#ffffff', [0, 0.27, 0], [0.25, 0, 0], [0.85, 0.9, 1.2]], ['ball', [0.1, 10], '#ffffff', [0, 0.42, 0.15], [0, 0, 0], [0.8, 1.3, 0.85]], ['ball', [0.07, 10], '#ffffff', [0, 0.55, 0.19]], ['cone', [0.12, 0.26, 6], '#e8ddd0', [0, 0.38, -0.24], [-0.8, 0, 0], [0.55, 1, 1]], ['cone', [0.022, 0.08, 6], '#e8a030', [0, 0.54, 0.28], [1.571, 0, 0]], ['box', [0.02, 0.07, 0.09], '#d23a2a', [0, 0.625, 0.19]], ['ball', [0.025, 6], '#d23a2a', [0, 0.48, 0.25]], ...[-1, 1].flatMap((s) => [['ball', [0.1, 8], '#efe6da', [s * 0.125, 0.29, -0.02], [0.25, 0, 0], [0.35, 0.75, 1.2]], ['cyl', [0.012, 0.012, 0.17, 5], '#e8a030', [s * 0.06, 0.08, 0.02]], ['box', [0.06, 0.015, 0.09], '#e8a030', [s * 0.06, 0.008, 0.05]], ['ball', [0.012, 5], '#1a1410', [s * 0.05, 0.565, 0.235]]])]);
  birds = new T.InstancedMesh(hen, instMat, 9); birds.castShadow = true; birds.frustumCulled = false; const C = ['#f4ece0', '#b5653a', '#8a4a2c', '#f0e4d0', '#5a4a44', '#c98a4a']; for (let i = 0; i < 9; i++) { const at = i < 5 ? [-9.5, 10] : [18.8, 1]; hens.push({ x: at[0] + rnd(-2, 2), z: at[1] + rnd(-2, 2), hx: at[0], hz: at[1], d: rnd(0, 6), t: rnd(0, 3), st: 0, w: 0, s: rnd(0.9, 1.12) }); birds.setColorAt(i, new T.Color(C[i % 6])); } scene.add(birds);
  // Ahırdaki atlar
  if (!V) for (const [x, z, d] of [[sx - 2.2, sz - 0.4, 0.1], [sx + 2.6, sz + 5, -1.2]]) { const r = MAKE.at(); r.root.position.set(x, H(x, z), z); r.root.rotation.y = d; scene.add(r.root); horses.push({ x, z, d, r, t: rnd(0, 9), k: horses.length }); }
  if (!V) horses[1].r.mmat.color.set('#b9a898');
  for (const n of G.npcs) { n.staff = STAFF.has(n.k); n.i = 0; n.t = rnd(0, 6); n.st = 'at'; n.yaw = n.d; }
}

// ---------- Demirci ----------
// Isıt, döv, yeniden ısıt, döv, su ver, bile, incele, rafa koy. Her turda başka bir parça
const SM = SMITH, P0 = { heat: [SM.hearth[0] - 1.75, SM.hearth[1] + 0.05, PI / 2], beat: [SM.anvil[0], SM.anvil[1] - 0.72, 0], dip: [SM.trough[0], SM.trough[1] - 0.78, 0], grind: [SM.wheel[0], SM.wheel[1] - 0.72, 0], look: [SM.anvil[0] - 0.6, SM.anvil[1] - 1.3, 0.1], rack: [SM.rack[0] - 0.75, SM.rack[1] + 0.1, 1.2] };
const PLAN = [['heat', 5], ['beat', 8], ['heat', 3.5], ['beat', 6.5], ['dip', 2.6], ['grind', 5.5], ['look', 3], ['rack', 1.4]];
let step = 0, sT = 0, heat = 0, lastBeat = 0, nameQ = null; const HOT = new T.Color('#ff5a10'), COL = new T.Color(), hand = new T.Vector3();
function smith(n, dt, d) {
  const r = n.r, t = G.time, talk = d < 2.5 && G.mode !== 'title' && !n.busy; if (!cur) { const L = Object.keys(WORK).filter((k) => k !== nameQ); cur = nameQ = pick(L); heat = 0; step = 0; sT = 0; for (const k in items) if (!shelf.includes(k)) items[k].visible = false; }
  const [act, dur] = PLAN[step], [px, pz, pd] = P0[act], o = items[cur], W = WORK[cur]; let P = null, at = false;
  if (!talk) { const w = walk(n, px, pz, dt, 1.5); if (w === null) { n.x = px; n.z = pz; } at = w !== false; if (at) { n.d = pd; sT += dt; if (sT > dur) { sT = 0; step++; if (step >= PLAN.length) { if (shelf.length > 2) items[shelf.shift()].visible = false; shelf.push(cur); cur = null; shelf.forEach((k, i) => { const q = items[k], [rx, rz] = SM.rack, a = -0.75, u = (i - 1) * 0.55; q.position.set(rx + cos(a) * u + sin(a) * 0.22, H(rx, rz) + 0.88, rz - sin(a) * u + cos(a) * 0.22); q.rotation.set(k === 'kalkan' ? 0 : k === 'migfer' ? 0 : 1.5, a + (k === 'kalkan' ? -PI / 2 : 0), 0); q.visible = true; if (q.material.emissive) q.material.emissive.setRGB(0, 0, 0); }); return { mv: false }; } } } }
  const s = sin(t * 1.8), busy = at && !talk; heat = max(0, min(1, heat + dt * (busy && act === 'heat' ? 0.32 : busy && act === 'dip' ? -0.9 : act === 'beat' ? -0.07 : -0.02)));
  if (o.material.emissive) o.material.emissive.copy(COL.copy(HOT).multiplyScalar(heat * heat * 1.5));
  // Parçanın yeri: örste, ocakta, suda, taşta ya da sol elde
  o.visible = true; const g = H(px, pz), h = [0, 0, 0], ry = H(n.x, n.z);
  if (busy && act === 'beat') { const [ax, az] = SM.anvil; o.position.set(ax, g + (cur === 'migfer' ? 1.02 : cur === 'kalkan' ? 1.03 : 0.99), az); o.rotation.set(...W[1]); if (cur === 'migfer') o.rotation.x = 0.4; }
  else if (busy && act === 'heat') { o.position.set(SM.hearth[0] - 0.45, g + 1.2, SM.hearth[1] + 0.05); o.rotation.set(0, PI / 2, cur === 'kalkan' ? 1.3 : 0.2); }
  else if (busy && act === 'dip') { const q = min(1, sT / 0.5) - max(0, (sT - 2.1) / 0.5); o.position.set(SM.trough[0], g + 0.95 - q * 0.42, SM.trough[1]); o.rotation.set(0.9, 0, 0.2); }
  else if (busy && act === 'grind') { o.position.set(SM.wheel[0], g + 1.3, SM.wheel[1] - 0.12 + sin(t * 3) * 0.07); o.rotation.set(0.35, 0, cur === 'kalkan' ? 1.4 : 1.57); }
  else { const a = r.root.rotation.y; r.foreL.updateWorldMatrix(true, false); hand.set(0, -r.len.foreL - 0.06, 0.03).applyMatrix4(r.foreL.matrixWorld); o.position.copy(hand); o.rotation.set(busy && act === 'look' ? -0.9 : 0.35, a + (busy && act === 'look' ? sin(t * 1.6) * 0.5 : 0), 0); if (cur === 'kilic' || cur === 'balta' || cur === 'topuz') o.position.y += 0.05; }
  if (talk) P = TALKP(n, s, t);
  else if (at) {
    if (act === 'beat') { const f = (sT * 1.05) % 1, q = f < 0.55 ? (1 - cos(f / 0.55 * PI)) / 2 : max(0, 1 - (f - 0.55) / 0.1), c = floor(sT * 1.05) + (f > 0.64 ? 1 : 0); P = { armR: [-0.55 - q * 1.75, 0.22, -0.08], foreR: [-0.55 - q * 0.6], weapon: [0.1 + q * 0.3], armL: [-0.78, -0.3, 0.1], foreL: [-0.62], torso: [0.32 - q * 0.26, q * -0.22], head: [0.22], legR: [0.2], legL: [-0.25], shinL: [0.25], fast: 1 };
      if (c !== lastBeat) { lastBeat = c; if (f > 0.6) { A.play('anvil', n.x, n.z); fx.spark(SM.anvil[0], 1.0, SM.anvil[1], heat > 0.4 ? '#ffc04a' : '#ffe9b0', 8 + heat * 16 | 0, 3.2, 0.09, 3, 0.45, 9); o.position.y += 0.02; } } }
    else if (act === 'heat') { const q = sin(sT * 3.2); P = { armR: [-1.15 + q * 0.45, -0.3, -0.2], foreR: [-0.55 - q * 0.3], armL: [-1.0, -0.1, 0.05], foreL: [-0.45], torso: [0.15 + q * 0.06], head: [0.12] }; if (random() < dt * 9) fx.spark(SM.hearth[0] - 0.35 + rnd(-0.3, 0.3), 1.3, SM.hearth[1] + rnd(-0.3, 0.3), pick(['#ff9a3a', '#ffd06a']), 1, 1.2, 0.09, 3, 0.9, -1.6); }
    else if (act === 'dip') { P = { armR: [-0.4, 0, -0.2], armL: [-1.05, -0.1, 0.05], foreL: [-0.3], torso: [0.35], head: [0.2] }; if (sT > 0.45 && sT < 2.2) { if (!n.hiss) { n.hiss = 1; A.play('quench', n.x, n.z); } if (random() < dt * 16) fx.puff(SM.trough[0] + rnd(-0.4, 0.4), 0.8, SM.trough[1], '#e8eef2', 1, 0.8, 0.5, 1.5, 1.3, 0.4); } }
    else if (act === 'grind') { n.hiss = 0; P = { armR: [-1.05 + sin(t * 3) * 0.1, 0.35, 0], foreR: [-0.6], armL: [-1.05 + sin(t * 3) * 0.1, -0.35, 0], foreL: [-0.6], torso: [0.25], head: [0.25], legR: [-0.12 - sin(t * 6) * 0.1], shinR: [0.3 + sin(t * 6) * 0.15] }; wheelV = min(11, wheelV + dt * 12); if (floor(sT / 1.1) !== n.gr) { n.gr = floor(sT / 1.1); A.play('grind', n.x, n.z); } if (random() < dt * 34) fx.spark(SM.wheel[0] + 0.05, 1.25, SM.wheel[1] + 0.05, '#ffdf9a', 1, 2.4, 0.07, 1.2, 0.4, 7); }
    else if (act === 'look') P = { armL: [-1.35, -0.35, 0.05], foreL: [-0.85], armR: [-0.25, 0, -0.2], torso: [-0.03, 0.1], head: [0.15, 0.25] };
    else P = { armL: [-1.3, 0, 0.1], foreL: [-0.3], armR: [-0.2, 0, -0.15], torso: [0.12] };
  }
  return { mv: !talk && !at, P, talk };
}

// ---------- Kareler ----------
export function update(dt) {
  const cx = G.cx, cz = G.cz, t = G.time, inV = abs(cx) < 48 && abs(cz) < 48; wheelV = max(0, wheelV - dt * 3.5); wheel.rotation.z -= wheelV * dt;
  for (const n of G.npcs) {
    if (n.kendi) continue; n.busy = max(0, (n.busy || 0) - dt); const r = n.r, far = abs(n.x - cx) > 34 || abs(n.z - cz) > 34; r.root.visible = !far; r.far = G.mode !== 'title' && hypot(n.x - cx, n.z - cz) > 14; const d = hypot(G.P.x - n.x, G.P.z - n.z), s = sin((t + n.x) * 1.8), T0 = t + (n.hx ??= n.x); if (far && n.k !== 'borin') continue; if (far && !inV) continue;
    let mv = false, P = null, talk = false;
    if (n.busy > 0 || n.away) { mv = n.busy > 0 && n.sp > 0; if (!mv) { talk = d < 4; P = talk ? TALKP(n, s, T0) : POSE.guard(s, T0); if (talk) n.d = atan2(G.P.x - n.x, G.P.z - n.z); } }
    else if (n.k === USTA) { const q = smith(n, dt, d); mv = q.mv; P = q.P; talk = q.talk; if (far) continue; if (!P && !mv) P = POSE.idle(s, T0); if (talk) n.d = atan2(G.P.x - n.x, G.P.z - n.z); }
    else {
      const L = ROUTE[n.k], q = L[n.i % L.length]; talk = d < (n.st === 'go' ? 2.2 : 3.2) && G.mode !== 'title';
      if (!talk && n.st === 'go') { const w = walk(n, q[0], q[1], dt, n.k === 'can' ? 1.6 : 1.25); mv = w === false; if (w !== false) { if (w === null) n.i = random() * L.length | 0; else { n.st = 'at'; n.t = rnd(q[4], q[5]); } } }
      else if (!talk && (n.t -= dt) <= 0) { let j = random() * L.length | 0; if (j === n.i % L.length) j = (j + 1) % L.length; n.i = j; n.st = 'go'; }
      if (!mv) { P = talk ? TALKP(n, s, T0) : POSE[n.st === 'at' ? q[3] : 'idle'](s, T0); n.d = talk ? atan2(G.P.x - n.x, G.P.z - n.z) : n.st === 'at' ? q[2] : n.d; work(n, n.st === 'at' && !talk ? q[3] : '', dt, t); }
    }
    r.root.position.set(n.x, H(n.x, n.z), n.z); r.root.rotation.y += angD(n.d, r.root.rotation.y) * min(1, dt * (mv ? 7 : 5));
    n.m = (n.m || 0) + ((mv ? 1 : 0) - (n.m || 0)) * min(1, dt * 7);
    if (n.m > 0.05 && (mv || !P)) { const v = n.busy > 0 ? n.sp : n.wv || 1.2, m = n.m * min(1, 0.45 + v * 0.2); if (!(n.busy > 0)) n.walk = (n.walk || 0) + dt * v * cadence('npc', r, m); const g = gait('npc', r, n.walk || 0, m, t, n.hx); const q = { ...g.p, ...g.legs }; if (n.staff) { q.armR = [-0.65, 0, -0.14]; q.weapon = [0.65]; } if (n.k === USTA) { q.armL = [-0.75, -0.2, 0.1]; q.foreL = [-0.9]; } pose(r, q, 1 - exp(-24 * dt)); r.body.position.y = r.hip + g.by; continue; }
    const by = P?.by || 0, K = P?.fast ? 26 : 9; { const q = { ...BASE, ...P }; for (const k in q) if (!Array.isArray(q[k])) delete q[k]; pose(r, q, min(1, dt * K)); } r.body.position.y += (r.hip + by + s * 0.006 - r.body.position.y) * min(1, dt * 8);
  }
  birds.visible = inV; if (inV) flock(dt); for (const h of horses) horse(h, dt, t, inV);
}
// Durağa göre küçük efektler
function work(n, k, dt, t) {
  if (k === 'cast') { if (random() < dt * 7) { const a = rnd(0, 6.3); fx.spark(ex + cos(a) * 0.4, rnd(1.2, 1.7), ez + sin(a) * 0.4, pick(['#c9a4ff', '#8fe0ff']), 1, 0.6, 0.13, 1.2, 1.3, -1); } }
  else if (k === 'mix') { if (random() < dt * 2.2) fx.puff(hx + 0.2, 1.2, hz + 0.1, '#bfe8c0', 1, 0.35, 0.2, 0.6, 1.3, 0.3); }
  else if (k === 'hoe' || k === 'fork') { const c = floor(t * (k === 'hoe' ? 0.35 : 0.3)); if (c !== n.c) { n.c = c; A.play('sweep', n.x, n.z); fx.spark(n.x + sin(n.d) * 0.8, 0.1, n.z + cos(n.d) * 0.8, k === 'hoe' ? '#8a6a42' : '#e0c06a', 5, 1.4, 0.1, 1.6, 0.5, 5); } }
  else if (k === 'bow') { const c = (t + n.hx) * 0.28, i = floor(c + 0.45); if (i !== n.c) { n.c = i; const tx = 10.4, tz = 11.6, dx = tx - n.x, dz = tz - n.z, l = hypot(dx, dz); A.play('bow', n.x, n.z); fx.spark(n.x + dx / l * 0.8, 1.35, n.z + dz / l * 0.8, '#fff0d0', 3, 1, 0.06, 0.5, 0.25); shot = { x: n.x, z: n.z, dx: dx / l, dz: dz / l, l, t: 0 }; } }
  if (shot) { shot.t += dt * 24; if (shot.t > shot.l - 0.5) { fx.spark(shot.x + shot.dx * shot.l, 1.15, shot.z + shot.dz * shot.l, '#d2b061', 7, 1.4, 0.09, 1.5, 0.4, 5); shot = null; } else fx.spark(shot.x + shot.dx * shot.t, 1.35, shot.z + shot.dz * shot.t, '#f4e6c8', 2, 0.1, 0.07, 0, 0.12); }
}
let shot = null; const MM = new T.Matrix4(), QA = new T.Quaternion(), EA = new T.Euler(0, 0, 0, 'YXZ'), PV = new T.Vector3(), SV = new T.Vector3();
function flock(dt) {
  hens.forEach((h, i) => {
    const d = hypot(G.P.x - h.x, G.P.z - h.z), a = atan2(h.x - G.P.x, h.z - G.P.z); if (d < 2.2 && h.st !== 2 && G.mode !== 'title') { h.st = 2; h.t = rnd(0.8, 1.5); if (random() < 0.3) A.play('hen', h.x, h.z); fx.spark(h.x, 0.4, h.z, '#f4ece0', 3, 0.8, 0.09, 1.2, 0.8, 1.2); }
    if ((h.t -= dt) <= 0) { h.st = random() < 0.55 ? 0 : 1; h.t = h.st ? rnd(1, 2.6) : rnd(1.5, 4.5); if (h.st) h.g = hypot(h.x - h.hx, h.z - h.hz) > 3.6 ? atan2(h.hx - h.x, h.hz - h.z) : rnd(0, 6.3); }
    if (h.st) { const v = h.st === 2 ? 3.6 : 0.7, g = h.st === 2 ? a + sin(h.t * 9) * 0.6 : h.g; h.d += angD(g, h.d) * min(1, dt * 9); const o = { x: h.x + sin(h.d) * v * dt, z: h.z + cos(h.d) * v * dt }; collide(o, 0.2); h.x = o.x; h.z = o.z; h.w += dt * v * 9; }
    const peck = h.st === 0 ? max(0, sin(G.time * 5 + i * 2)) * (sin(G.time * 0.7 + i) > -0.2 ? 1 : 0) : 0, hop = h.st ? abs(sin(h.w)) * (h.st === 2 ? 0.1 : 0.025) : 0;
    EA.set(peck * 0.75, h.d, h.st ? sin(h.w) * 0.08 : 0); birds.setMatrixAt(i, MM.compose(PV.set(h.x, H(h.x, h.z) + hop, h.z), QA.setFromEuler(EA), SV.setScalar(h.s)));
  }); birds.instanceMatrix.needsUpdate = true;
}
function horse(h, dt, t, inV) {
  const r = h.r; r.root.visible = inV && abs(h.x - G.cx) < 30 && abs(h.z - G.cz) < 30 && !(h.k === 0 && G.P?.at && G.P.at.s !== 'off'); if (!r.root.visible) return; h.t += dt; const g = gait('at', r, 0, 0, t, h.x), graze = sin(h.t * 0.22 + h.k * 2) > 0.1 ? 1 : 0; h.g = (h.g || 0) + (graze - (h.g || 0)) * min(1, dt * 1.4);
  const p = { ...g.p, ...g.legs }; p.head = [(p.head?.[0] || 0) + h.g * 0.75 + sin(t * 2.2) * 0.05 * h.g, sin(t * 0.5 + h.k) * 0.25 * (1 - h.g)]; if (p.neck || r.neck) p.neck = [h.g * 0.7]; pose(r, p, min(1, dt * 6)); r.body.position.y = r.hip + g.by; if (random() < dt * 0.03) A.play('horse', h.x, h.z);
}
// Oyuncu köylülerin içinden geçmez, onları hafifçe iter
export function push(p) { for (const n of G.npcs) { const dx = p.x - n.x, dz = p.z - n.z, q = hypot(dx, dz); if (q < 0.78 && q > 1e-3) { p.x = n.x + dx / q * 0.78; p.z = n.z + dz / q * 0.78; } } }
