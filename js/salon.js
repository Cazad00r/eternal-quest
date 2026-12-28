// Mühür Salonu: ana menünün ve karakter yaratmanın üç boyutlu sahnesi. İlk tapınakta, akşam alacasında,
// savaşçı mührün ortasında durur; yedi kristal çevresinde döner, bulunanlar kendi renginde yanar.
import * as T from '../vendor/three.module.min.js';
import { heroGait } from './anim.js';
import { pose } from './models.js';
import { kiris, TIP } from './silah.js';
import { tut, jest } from './tavir.js';
import { glowSprite } from './world.js';
import { ARENA } from './data.js';
import { stud } from './kumas.js';

const { PI, sin, cos, exp, min, max } = Math, [AX, AZ] = ARENA;
const ACI = 0.42; // bakış açısı: arkadaki büyük kristal yüzün gerisinde kalmasın
export const TAN = 0.715; // sahnenin sabit saati: akşam alacası
export const KRISTAL = ['#3fe08a', '#4aa8ff', '#e6f6ff', '#ff5b3a', '#b06bff', '#ffc84a', '#7f8cff'];
// Kumaş renkleri: ad, düğme rengi, boya
export const RENK = [['Doğal', '#6f6a52'], ['Kızıl', '#9c2a26'], ['Lacivert', '#2f4f94'], ['Orman', '#2f7440'], ['Mor', '#63409a'], ['Hardal', '#b98a2c'], ['Turkuaz', '#1f7f86'], ['Kara', '#2b2b33']];
const C = new T.Color(), M4 = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler(), V = new T.Vector3(), Z = new T.Vector3();
let X, gems, halo = [], ring, k = 0, kT = 0, near = 0, nearT = 0, yaw = 0, spinV = 0, hail = 0, lit = 0, held = null, jT = 0;

export function dye(r, i) { if (!r?.dye) return; const c = RENK[i || 0]; if (!i || !c) { r.dye.value.w = 0; return; } C.set(c[1]); r.dye.value.set(C.r, C.g, C.b, 1); }

export function init(x) {
  X = x; const g = new T.OctahedronGeometry(0.2, 0); g.scale(0.62, 1.9, 0.62); const p = g.attributes.position, c = new Float32Array(p.count * 3); // yüzlerin ışığı köşelere işlenir
  for (let i = 0; i < p.count; i += 3) { const v = 0.5 + 0.62 * ((i / 3 * 37 % 8) / 8); for (let j = 0; j < 9; j++) c[i * 3 + j] = v; }
  g.setAttribute('color', new T.BufferAttribute(c, 3)); gems = new T.InstancedMesh(g, new T.MeshBasicMaterial({ vertexColors: true, fog: false }), 7); gems.frustumCulled = false;
  ring = new T.Mesh(new T.RingGeometry(1.02, 1.1, 72).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#ffcf7a', transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending }));
  for (let i = 0; i < 7; i++) { gems.setColorAt(i, C.set('#fff')); halo.push(glowSprite(KRISTAL[i], 1.3)); }
  const el = X.el; // savaşçı parmakla çevrilir
  el.addEventListener('pointerdown', (e) => { if (X.G.mode === 'title') held = e.clientX; }); addEventListener('pointermove', (e) => { if (held == null) return; const d = e.clientX - held; held = e.clientX; yaw += d * 0.011; spinV = d * 0.3; }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { held = null; });
}
export function on(v) { for (const o of [gems, ring, ...halo]) v ? X.scene.add(o) : X.scene.remove(o); }
// Açılış: kamera gökten iner, kristaller uzaktan gelip halkaya oturur
export const enter = () => { k = 0; kT = 1; }, skip = () => { k = kT = 1; near = nearT; };
export const zoom = (v) => { nearT = v ? 1 : 0; };
export const greet = () => { hail = 1.5; yaw = 0; spinV = 0; };
export const shards = (n) => { lit = n; };

export function step(dt, r) {
  const t = X.G.time, y0 = X.H(AX, AZ); k += (kT - k) * (1 - exp(-1.5 * dt)); if (kT - k < 0.002) k = kT; near += (nearT - near) * (1 - exp(-4 * dt)); hail = max(0, hail - dt);
  if (held == null) { yaw += spinV * dt; spinV *= exp(-3 * dt); yaw -= yaw * (1 - exp(-0.35 * dt)); yaw = ((yaw + PI) % (2 * PI) + 2 * PI) % (2 * PI) - PI; }
  if (r) {
    const q = (r.selK = (r.selK || 0) + ((hail > 0.35 ? 1 : 0) - (r.selK || 0)) * (1 - exp(-7 * dt))), hg = heroGait(r, 0, 0, t, 1), p = { ...hg.p, ...hg.legs }, W = X.G.P.W, L = W !== TIP.kilic ? W.gard : { armR: [-1.15, -0.1, -0.3], foreR: [-0.75], weapon: [0.7, -0.1], armL: [-0.75, -0.3, 0.2], foreL: [-0.85], torso: [0.02, -0.14], head: [-0.08, 0.08] };
    tut(r, W, p, 0, 0, 0, t); { const j = jest(r, W); jT += dt; if (hail > 0) jT = -1.2; else if (jT > j.s + 9) jT = 0; if (jT > 0 && jT < j.s) X.keys(p, jT, j.K); } for (const n in L) p[n] = [0, 1, 2].map((c) => (p[n]?.[c] || 0) + ((L[n][c] || 0) - (p[n]?.[c] || 0)) * q); pose(r, p, 1 - exp(-12 * dt)); r.body.rotation.set(0, 0, 0); r.body.position.y = r.hip + hg.by; r.root.position.set(AX, y0, AZ); r.root.rotation.y = yaw + ACI + 0.12; r.mat.emissive.set('#000000'); r.root.updateMatrixWorld(); kiris(r, X.G.P.gid ?? X.G.P.wid, 0, false);
  }
  const e = 1 - (1 - k) ** 3, R = 2.35 + (1 - e) * 7;
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * 2 * PI + t * 0.16 + (1 - e) * 3, x = AX + sin(a) * R - sin(ACI) * 2.1, z = AZ + cos(a) * R * 0.92 - cos(ACI) * 2.1, w = cos(a), y = y0 + 1.75 - w * 1.2 + sin(t * 1.1 + i * 1.7) * 0.07 + (1 - e) * 3, has = i < lit, b = has ? 1 : 0.34;
    V.set(x, y, z); Q.setFromEuler(E.set(sin(t * 0.5 + i) * 0.14, t * 0.7 + i, 0.1)); gems.setMatrixAt(i, M4.compose(V, Q, Z.setScalar(has ? 1.12 : 0.86))); gems.setColorAt(i, C.set(has ? KRISTAL[i] : '#8fa6bd').multiplyScalar(b)); halo[i].position.copy(V); halo[i].material.opacity = (has ? 0.85 : 0.14) * min(1, e * 1.4); halo[i].scale.setScalar(has ? 1.5 + sin(t * 2 + i) * 0.12 : 0.9);
  }
  gems.instanceMatrix.needsUpdate = true; gems.instanceColor.needsUpdate = true; ring.position.set(AX, y0 + 0.035, AZ); ring.material.opacity = 0.34 + 0.1 * sin(t * 1.6) + hail * 0.25; ring.scale.setScalar(1 + sin(t * 1.6) * 0.015);
}
// wide: yatay ekran. Yatayda savaşçı ortanın biraz sağında, dikeyde üstte durur; alttaki yer düğmelerindir
export function view(cam, camP, wide) {
  const y0 = X.H(AX, AZ), t = X.G.time, e = 1 - (1 - k) ** 3, u = 1 - e, a = ACI + sin(t * 0.21) * 0.05 + u * 0.7, d = (wide ? 4.35 - near * 0.45 : 6.4 - near * 0.5) + u * 12;
  const tx = AX, ty = y0 + (wide ? 1.0 : 0.5 - near * 0.1) + u * 2.2; cam.position.set(tx + sin(a) * d, ty + 0.42 + u * 7.5, AZ + cos(a) * d); cam.lookAt(tx, ty, AZ); camP.set(AX, y0, AZ); stud.value = 0.95;
}
