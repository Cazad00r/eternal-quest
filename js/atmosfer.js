// Gün saatine göre renk ve hava. gun.js ışığı, sinema.js son görüntüyü buradan okur; hepsi sayıdır, ek çizim geçişi yoktur.
// Işık düzeyi 0 olan telefonda yalnız ışık anahtarları ile ufuk rengi değişir, ekran kartına yeni yük binmez.
import * as T from '../vendor/three.module.min.js';
const { max, min, abs, exp } = Math, C = (s) => new T.Color(s), V = (x, y, z) => new T.Vector3(x, y, z), yum = (a, b, v) => { v = max(0, min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); };

// an | güneş rengi, gücü | gök ışığı, gücü | ufuk rengi | bölge rengi payı | gece payı | güneş yüksekliği | gölge tonu | ışık tonu | karşıtlık, doygunluk, pozlama
const K = [
  [0, '#ffb27c', 2.35, '#a9b0dc', 0.98, '#dcb4b0', 0.3, 0.42, 0.56, [0.9, 0.96, 1.14], [1.09, 0.99, 0.88], 0.2, 1.06, 1.04],
  [0.07, '#ffd096', 3.6, '#b0c6f2', 1.12, '#bcc4cc', 0.42, 0.05, 0.72, [0.93, 0.98, 1.09], [1.08, 1, 0.89], 0.22, 1.08, 1.02],
  [0.16, '#ffe3b4', 3.75, '#bcd4f6', 1.2, '#9cbccf', 0.5, 0, 1, [0.94, 0.99, 1.07], [1.05, 1.005, 0.92], 0.2, 1.08, 1],
  [0.5, '#ffe0ae', 3.75, '#bcd4f6', 1.2, '#a2bccb', 0.5, 0, 1, [0.94, 0.99, 1.07], [1.05, 1.005, 0.92], 0.2, 1.08, 1],
  [0.61, '#ffc07c', 3.4, '#b4b6e6', 1.2, '#e3c0a4', 0.32, 0.08, 0.66, [0.9, 0.96, 1.15], [1.08, 1, 0.88], 0.24, 1.08, 1.02],
  [0.685, '#ff9a68', 2.3, '#8d90d6', 1.08, '#cf8f86', 0.2, 0.52, 0.5, [0.86, 0.94, 1.18], [1.09, 0.98, 0.88], 0.24, 1.06, 1.08],
  [0.75, '#b9cbf4', 1.5, '#6c82ba', 0.92, '#1b2a44', 0.12, 1, 0.8, [0.84, 0.96, 1.16], [1.05, 1, 0.93], 0.16, 0.94, 1.12],
  [0.94, '#b9cbf4', 1.5, '#6c82ba', 0.92, '#1b2a44', 0.12, 1, 0.8, [0.84, 0.96, 1.16], [1.05, 1, 0.93], 0.16, 0.94, 1.12],
  [1, '#ffb27c', 2.35, '#a9b0dc', 0.98, '#e8b49c', 0.35, 0.42, 0.56, [0.93, 0.96, 1.12], [1.1, 0.99, 0.86], 0.2, 1.04, 1.04],
].map(([t, a, ai, b, bi, u, up, n, h, g, i, kt, dy, pz]) => ({ t, a: C(a), ai, b: C(b), bi, u: C(u), up, n, h, g: V(...g), i: V(...i), kt, dy, pz }));
export const KEYS = K;
/** Son görüntünün okuduğu değerler. sis: x yer sisi, y yükseklikte sönüşü, z uzak pus, w güneşe bakan parıltı */
export const A = { golge: V(1, 1, 1), isik: V(1, 1, 1), ton: new T.Vector4(0.16, 1.07, 1, 0), sis: new T.Vector4(), pus: V(0, 0, 0), gunes: V(0, 0, 0), dip: 0, sok: [] };
const KARI = V(0.985, 1, 1.03), kar = (a, b, k) => a + (b - a) * k, cu = C('#fff'), cz = C('#fff');
/** Zemin nemli, karlı ya da ormanlık olunca pus kalınlaşır. o: { kar, yag, orman } 0..1 */
export function guncelle(a, b, k, sky, W, sun, o) {
  A.golge.lerpVectors(a.g, b.g, k); A.isik.lerpVectors(a.i, b.i, k); if (o.kar > 0.01) A.isik.lerp(KARI, o.kar * 0.75 * (1 - yum(0.3, 0.9, a.n))); const n = kar(a.n, b.n, k), al = 1 - yum(0.5, 1, kar(a.h, b.h, k)); // al: güneşin alçaklığı
  // Kar ışığı geri yansıtır: göz kısılır, gölgesi mavileşir
  A.ton.set(kar(a.kt, b.kt, k) * (1 + 0.25 * W.rain), kar(a.dy, b.dy, k) * (1 - 0.14 * W.rain), kar(a.pz, b.pz, k) * (1 - o.kar * (n > 0.5 ? 0.3 : 0.2)) * (1 + 0.1 * n * (1 - o.kar)), 0);
  A.sis.set((0.05 + 0.2 * al * (1 - 0.55 * n) + 0.05 * n + 0.06 * W.rain + 0.06 * W.kar) * (1 + o.orman * 0.45), 0.42, 0.005 + 0.004 * al + 0.004 * W.rain, (0.5 + 0.5 * al) * (1 - 0.8 * W.rain));
  cu.copy(a.u).lerp(b.u, k); A.pus.set(cu.r, cu.g, cu.b).multiplyScalar(0.62 * (1 - n * 0.35)); A.gunes.set(sun.color.r, sun.color.g, sun.color.b).multiplyScalar((0.34 + 0.24 * al) * (1 - 0.72 * n));
}
/** Uzağın rengi: bölgenin kendi tonu saatin ufuk rengine karışır */
export function ufuk(a, b, k, sky, f, hedef) { cu.copy(a.u).lerp(b.u, k); const p = kar(a.up, b.up, k); hedef.setRGB(kar(cu.r, sky.r * kar(a.kf ?? 1, 1, k), p) * f, kar(cu.g, sky.g, p) * f, kar(cu.b, sky.b, p) * f); return hedef; }

// ---------- Şok dalgası: ağır darbede görüntü bir an dışa doğru kırılır. Ek geçiş yok, son adımda okunan bir halka ----------
export function sok(x, y, z, guc = 1) { if (A.sok.length > 1) A.sok.shift(); A.sok.push({ x, y, z, g: guc, t: 0 }); }
const sP = V(); export function sokAdim(dt, cam, u) { // u: vec4(ekran x, y, yarıçap, güç)
  let q = null; for (const s of A.sok) { s.t += dt; if (s.t < 0.42) q = s; } A.sok = A.sok.filter((s) => s.t < 0.42); if (!q) { u.w = 0; return; }
  sP.set(q.x, q.y, q.z).project(cam); const k = q.t / 0.42; u.set(sP.x * 0.5 + 0.5, sP.y * 0.5 + 0.5, 0.03 + 0.34 * (1 - (1 - k) ** 2) * Math.min(1.4, q.g), (1 - k) ** 1.5 * 0.018 * q.g);
}
