// Pişirme: dünyanın durağan ışık bilgisi açılışta bir kez hesaplanır, zemin ve çimen her karede yalnız tek bir dokuyu okur.
// r açıklık (ağaç tacı, kaya, duvar dibi: 1 açık, 0 kapalı), g yolun orta çizgisine uzaklık (0..8 m), ba kar yığınlarının ve tümseklerin eğimi
import * as T from '../vendor/three.module.min.js';
import { uni } from './models.js';
const { min, max, floor, hypot, abs, sin, cos, exp } = Math;
export const PN = 720, YOLR = 8, EGR = 0.9; // doku boyu, yolun en uzak ölçüsü, eğimin kat sayısı
// Yinelenen değer gürültüsü: rüzgâr yönünde uzayan kar sırtları bundan çıkar
const G = new Float32Array(4096); { let s = 41; for (let i = 0; i < 4096; i++) { s = (s * 16807) % 2147483647; G[i] = s / 2147483647; } }
const gur = (x, y) => { const a = floor(x), b = floor(y); let u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const i = a & 63, j = (b & 63) << 6, k = (a + 1) & 63, l = ((b + 1) & 63) << 6; return (G[j + i] * (1 - u) + G[j + k] * u) * (1 - v) + (G[l + i] * (1 - u) + G[l + k] * u) * v; };
/** o: { O, N, yol: [[x, z]...], agac: [x, z, taç, gövde, koyuluk], kutu: duvarlar, su(x, z) } */
export function pisir(o) {
  const n = PN, b = o.N / n, t0 = o.O + b / 2 - 0.5, ac = new Float32Array(n * n).fill(1), yd = new Float32Array(n * n).fill(YOLR), h = new Float32Array(n * n), kap = (v) => max(0, min(n - 1, v));
  const kare = (x, z, r, f) => { const i0 = kap(floor((x - r - t0) / b)), i1 = kap(floor((x + r - t0) / b) + 1), j0 = kap(floor((z - r - t0) / b)), j1 = kap(floor((z + r - t0) / b) + 1); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) f(j * n + i, t0 + i * b, t0 + j * b); };
  // Yolun orta çizgisi: tekerlek izi, ortadaki ot şeridi ve kenar yığını bundan okunur
  for (const P of o.yol) for (let q = 0; q < P.length - 1; q++) { const [ax, az] = P[q], dx = P[q + 1][0] - ax, dz = P[q + 1][1] - az, l = dx * dx + dz * dz || 1; kare(ax + dx / 2, az + dz / 2, Math.sqrt(l) / 2 + YOLR, (k, x, z) => { const t = max(0, min(1, ((x - ax) * dx + (z - az) * dz) / l)), d = hypot(x - ax - dx * t, z - az - dz * t); if (d < yd[k]) yd[k] = d; }); }
  // Yükselti: rüzgârın yığdığı sırtlar, yol kenarında kürünmüş kar
  for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) { const x = t0 + i * b, z = t0 + j * b, u = x * 0.86 + z * 0.5, v = z * 0.86 - x * 0.5, w = gur(u * 0.09, v * 0.09) * 5, s = 1 - abs(2 * gur(u * 0.12 + 9, v * 0.34 + w * 0.5) - 1), d = yd[k]; h[k] = s * s * 0.52 + gur(x * 0.21 + 7, z * 0.21) * 0.34 + gur(u * 0.42, v * 1.1 + 5) * 0.15 + (d < 5 ? (0.04 + 0.26 * gur(x * 0.33 + 3, z * 0.33)) * exp(-(((d - 2.8) / 0.8) ** 2)) - 0.16 * exp(-((d / 1.7) ** 4)) : 0); }
  for (const [x, z, r, g, a] of o.agac) { kare(x, z, max(r, g + 1.2), (k, X, Z) => { const d = hypot(X - x, Z - z); if (d < r) { const q = 1 - d / r; ac[k] *= 1 - a * q * (2 - q) * 0.85; } if (g > 0) { const e = max(0, d - g * 0.7); ac[k] *= 1 - 0.55 * exp(-e * 4.2); h[k] += 0.34 * exp(-((e / 0.62) ** 2)); } }); }
  for (const [x, z, , w, d, c, s] of o.kutu) kare(x, z, w + d + 1.8, (k, X, Z) => { const p = X - x, q = Z - z, u = max(0, abs(p * c - q * s) - w), v = max(0, abs(p * s + q * c) - d), e = hypot(u, v), kal = min(1, (d + 0.1) / 0.8); ac[k] = min(ac[k], 1 - (0.35 + 0.3 * kal) * exp(-e * 1.5)); if (kal > 0.6) h[k] = max(h[k], 0.2 + 1.05 * exp(-((e / 1.05) ** 2))); });
  const D = new Uint8Array(n * n * 4), e8 = (v) => max(0, min(255, 127.5 + v / EGR * 127.5 + 0.5));
  for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) { const q = k * 4, l = i ? k - 1 : k, r = i < n - 1 ? k + 1 : k, u = j ? k - n : k, a = j < n - 1 ? k + n : k; D[q] = 255 * max(0.12, ac[k]); D[q + 1] = yd[k] / YOLR * 255; D[q + 2] = e8((h[l] - h[r]) / (2 * b)); D[q + 3] = e8((h[u] - h[a]) / (2 * b)); }
  const t = new T.DataTexture(D, n, n, T.RGBAFormat); t.magFilter = t.minFilter = T.LinearFilter; t.needsUpdate = true; uni.yg.value = t; return D;
}
export const YERG = `uniform sampler2D uYg;\n`;
