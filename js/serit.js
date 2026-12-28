// Işık şeritleri: şimşek, dürtüş izi, ok izi. Hepsi tek ağda ve tek çizim çağrısında durur, her karede kameraya döner
import * as T from '../vendor/three.module.min.js';
import { sok } from './atmosfer.js';
const MAX = 220, L = [], { min, max, random } = Math, C = new T.Color(), d = new T.Vector3(), v = new T.Vector3(), s = new T.Vector3(), a = new T.Vector3();
let mesh, P, K, U;
export function init(scene) {
  const g = new T.BufferGeometry(), I = []; g.userData.tut = true; P = new Float32Array(MAX * 12); K = new Float32Array(MAX * 16); U = new Float32Array(MAX * 4);
  for (let i = 0; i < MAX; i++) { const n = i * 4; I.push(n, n + 1, n + 2, n + 1, n + 3, n + 2); U.set([-1, 1, -1, 1], n); }
  g.setAttribute('position', new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute('col', new T.BufferAttribute(K, 4).setUsage(T.DynamicDrawUsage)); g.setAttribute('s', new T.BufferAttribute(U, 1)); g.setIndex(I);
  mesh = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 col;attribute float s;varying vec4 c;varying float q;void main(){c=col;q=s;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec4 c;varying float q;void main(){float e=max(0.,1.-abs(q)),k=e*e;float lu=dot(c.rgb,vec3(.3,.59,.11)),ck=smoothstep(.72,.95,e),al=smoothstep(0.,.6,e)*c.a;vec3 g=max(mix(vec3(lu),c.rgb,1.5),vec3(0.));gl_FragColor=vec4(mix(g*1.15,pow(max(c.rgb,vec3(.004)),vec3(.25))*1.25,ck)*al*(1.+ck*.8),min(1.,al*.8));}' }));
  mesh.frustumCulled = false; mesh.visible = false; mesh.renderOrder = 5; scene.add(mesh);
}
const jag = (A, B, n, k) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, w = i && i < n ? k : 0; return [0, 1, 2].map((j) => A[j] + (B[j] - A[j]) * t + (random() - 0.5) * w); });
// Kırık çizgili şimşek. A, B: dünya noktaları
export function bolt(A, B, color = '#9fdcff', o = {}) { const l = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]), n = max(4, min(16, Math.round(l * (o.sik || 1.8)))); L.push({ A, B, n, k: o.k ?? 0.34 + l * 0.018, c: color, w: o.w || 0.12, t: 0, dur: o.dur || 0.24, j: 0, p: null }); if (L.length > 44) L.shift(); }
// Uca doğru incelen düz ışık: dürtüş ve ok izi
export function streak(A, B, color, o = {}) { L.push({ p: [A, [0, 1, 2].map((j) => A[j] + (B[j] - A[j]) * 0.75), B], c: color, w: o.w || 0.1, t: 0, dur: o.dur || 0.16, st: 1, a: o.a || 1 }); if (L.length > 44) L.shift(); }
// Ağır darbe ve büyü patlaması: merkezden saçılan ışınlar, çok güçlüyse göğe yükselen sütun ve görüntüyü kıran şok dalgası. Üçü de var olan çizimlere yazılır
let sonP = [0, 0, -9], saat = 0, tk = 11; const fr = () => (tk = (tk * 16807) % 2147483647) / 2147483647; // kendi rastlantısı: oyunun sırasına karışmaz
export function patlama(x, y, z, color, size) {
  if (saat - sonP[2] < 0.09 && Math.hypot(x - sonP[0], z - sonP[1]) < 2) return; sonP = [x, z, saat]; const n = min(9, 4 + Math.round(size * 0.7)), a0 = fr() * 6.28, l0 = min(3.4, 0.5 + size * 0.32);
  for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.28 + fr() * 0.5, e = 0.12 + fr() * 0.95, l = l0 * (0.6 + fr() * 0.7), c = Math.cos(e) * l, h = Math.sin(e) * l, q = 0.22; streak([x + Math.cos(a) * c * q, y + h * q, z + Math.sin(a) * c * q], [x + Math.cos(a) * c, y + h, z + Math.sin(a) * c], color, { w: 0.035 + size * 0.008, dur: 0.17 + fr() * 0.12, a: 1.1 }); }
  if (size >= 4.5) { const h = min(9, 3 + size * 0.6); streak([x, y + h, z], [x, y - 0.9, z], color, { w: 0.075 * size, dur: 0.4, a: 0.6 }); streak([x, y + h * 0.8, z], [x, y - 0.9, z], '#ffffff', { w: 0.022 * size, dur: 0.26, a: 0.8 }); }
  if (size >= 3.4) sok(x, y, z, min(1.25, size / 7.5));
}
export function update(dt, cam) {
  saat += dt;
  if (!mesh || (!L.length && !mesh.visible)) return; let n = 0;
  for (let i = L.length - 1; i >= 0; i--) {
    const e = L[i]; if ((e.t += dt) >= e.dur) { L.splice(i, 1); continue; } if (!e.st && (e.j -= dt) <= 0) { e.j = 0.055; e.p = jag(e.A, e.B, e.n, e.k); }
    const k = e.t / e.dur, al = (e.st ? (1 - k) * e.a : 1 - k * k); C.set(e.c); const q = e.p, m = q.length - 1;
    for (let j = 0; j < m && n < MAX; j++, n++) {
      a.fromArray(q[j]); d.fromArray(q[j + 1]).sub(a); v.copy(cam.position).sub(a); s.crossVectors(d, v).normalize();
      for (let h = 0; h < 2; h++) { const t = (j + h) / m, w = e.w * (e.st ? (t < 0.8 ? t / 0.8 : (1 - t) / 0.2) * (1 - k * 0.4) + 0.004 : 1 - 0.55 * t), b = q[j + h]; for (const [z, f] of [[0, -1], [1, 1]]) { const o = (n * 4 + h * 2 + z); P[o * 3] = b[0] + s.x * w * f; P[o * 3 + 1] = b[1] + s.y * w * f; P[o * 3 + 2] = b[2] + s.z * w * f; K[o * 4] = C.r; K[o * 4 + 1] = C.g; K[o * 4 + 2] = C.b; K[o * 4 + 3] = e.st ? al * t : al; } }
    }
  }
  mesh.visible = n > 0; if (n) { const g = mesh.geometry; g.attributes.position.needsUpdate = g.attributes.col.needsUpdate = true; g.setDrawRange(0, n * 6); }
}
