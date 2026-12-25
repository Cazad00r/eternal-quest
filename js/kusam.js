// Ash'in tasması ve sırt örtüsü: üç basamak, her biri ayrı model. Parçalar köpeğin gövde kemiğine bağlıdır.
import * as T from '../vendor/three.module.min.js';
import { kit, sin, cos, PI, abs, lerp } from './kit.js';
import { horn, shard } from './arms.js';
import { charMat } from './models.js';
const TAU = PI * 2, P = {}; let mat;
// Boyun halkası: ortası boyunda, yüzü öne ve yukarı bakar
const halka = (k, r, w, c, tc, m = 0) => k.sheet((u, v) => { const a = u * TAU; return [sin(a) * r * 0.92, cos(a) * r, (v - 0.5) * w]; }, { c, m, tc, tm: m ? 1 : 0.8, r: [0, 0, 0.18, 0.18], lip: 0.003, nu: 26, nv: 4, cl: true, t: 0.014, o: [0, 0, 0], ao: false });
const cevre = (n, r, f) => { for (let i = 0; i < n; i++) { const a = i / n * TAU; f(sin(a) * r * 0.92, cos(a) * r, a, i); } };
const TASMA = [
  (k) => { halka(k, 0.18, 0.05, '#6b3a1e/l', '#a8733c'); cevre(9, 0.187, (x, y) => k.stud([x, y, 0], 0.008, '#c9a052')); k.blob([0, -0.215, 0.01], [0.024, 0.03, 0.01], { c: '#d9a85a', m: 1, e: 0.9 }); },
  (k) => { halka(k, 0.182, 0.062, '#2c2320/l', '#8a939e'); cevre(11, 0.186, (x, y, a) => horn(k, [[x, y, 0], [x * 1.2, y * 1.2, 0], [x * 1.34, y * 1.34, 0]], 0.0165, '#b8a888/b', '#f4ecd4/b', { n: 5 })); },
  (k) => { halka(k, 0.184, 0.07, '#2a2438', '#d9b45a', 0.9); cevre(8, 0.19, (x, y, a, i) => (i % 2 ? k.stud([x, y, 0], 0.012, '#d9b45a') : shard(k, [x * 0.98, y * 0.98, 0], [x * 1.3, y * 1.3, 0], 0.02, '#5fd0ff', '#d0f4ff', { n: 5, m: 1.85 }))); k.blob([0, -0.225, 0.012], [0.03, 0.036, 0.014], { c: '#7fdcff', m: 1.9, e: 1 }); },
];
// Sırt örtüsü: omuzdan sağrıya, iki yandan kaburgaya iner
const ortu = (k, o) => k.sheet((u, v) => { const a = lerp(-o.a, o.a, u), z = lerp(0.3, -0.36, v), W = 0.158 + 0.024 * sin((z + 0.1) * 5), Y = 0.17 + 0.03 * cos((z - 0.1) * 5); return [sin(a) * (W + o.d), 0.0 + cos(a) * (Y + o.d), z]; }, { nu: 18, nv: 10, r: [0.07, 0.07, 0.07, 0.07], lip: 0.004, t: 0.012, o: [0, 0, 0], ao: false, ...o });
const kolan = (k, z, c, g) => { k.sheet((u, v) => { const a = u * TAU; return [sin(a) * 0.186, cos(a) * 0.2 - 0.005, z + (v - 0.5) * 0.03]; }, { c, nu: 24, nv: 2, cl: true, t: 0.008, ao: false, o: [0, 0, z] }); k.blob([0.187, 0.02, z], [0.008, 0.02, 0.02], { c: g, m: 1, e: 0.5 }); };
const ZIRH = [
  (k) => { ortu(k, { a: 1.5, d: 0.02, c: '#77716a/f', tc: '#a83a30/c' }); kolan(k, 0.12, '#5b3a22/l', '#c9a052'); kolan(k, -0.18, '#5b3a22/l', '#c9a052'); },
  (k) => { ortu(k, { a: 1.35, d: 0.016, c: '#4a3322/l', tc: '#8f6b3a/l' }); for (let r = 0; r < 6; r++) for (let i = 0; i < 9; i++) { const a = (i - 4 + (r % 2) * 0.5) * 0.3; if (abs(a) > 1.3) continue; const z = 0.24 - r * 0.105, W = 0.185, Y = 0.205; k.blob([sin(a) * W, cos(a) * Y, z], [0.034, 0.016, 0.058], { c: (i + r) % 2 ? '#a8573a/k' : '#8a4530/k', e: 0.8, n: 8, k: 5, rot: [0.18, 0, -a] }); } kolan(k, 0.14, '#3a2414/l', '#8a939e'); kolan(k, -0.2, '#3a2414/l', '#8a939e'); },
  (k) => { ortu(k, { a: 1.5, d: 0.022, c: '#241b38', m: 0.92, tc: '#8a5ad0', tm: 1 }); for (let r = 0; r < 4; r++) { const z = 0.2 - r * 0.15; for (const s of [-1, 1]) k.sheet((u, v) => { const a = s * lerp(0.1, 1.42, u); return [sin(a) * 0.2, cos(a) * 0.215 + 0.006, z + (v - 0.5) * 0.09 - u * 0.03]; }, { c: '#352a52', m: 0.95, tc: '#7a68b0', tm: 1, r: [0, 0, 0.2, 0.2], lip: 0.003, nu: 8, nv: 3, t: 0.01, ao: false, o: [0, 0, z] }); shard(k, [0, 0.2, z], [0, 0.3 - r * 0.012, z - 0.05], 0.028, '#7a2fe0', '#e0b0ff', { n: 5, m: 1.85 }); } kolan(k, 0.14, '#171028/l', '#b98aff'); kolan(k, -0.2, '#171028/l', '#b98aff'); },
];
// Tasma boyun kemiğine, örtü sırt kemiğine bağlanır; ölçüler yeni köpeğin boynuna ve kaburgasına göredir
const M4 = (x, y, z, rx, sx, sy, sz) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, 0, 0)), new T.Vector3(sx, sy, sz));
export function hazirla(r) { const yap = (ad, F, b, M) => { const g = new T.Group(); r.canli.tak(g, b, M); return F.map((f, i) => { let m = null; return () => (m ??= (() => { const q = kit(`dum${ad}${i}`, f), o = new T.Mesh(q.geo(), (mat ??= charMat())); o.castShadow = true; g.add(o); return o; })()); }); };
  P.t = yap('t', TASMA, 4, M4(0, 0.815, 0.43, -0.62, 0.84, 0.96, 1.1)); P.z = yap('z', ZIRH, 2, M4(0, 0.69, -0.02, 0, 0.97, 0.95, 0.72)); r.canli.isle(); }
export function giy(r, t, z) { for (const [k, n] of [['t', t], ['z', z]]) { P[k]?.forEach((f, i) => { if (i === n - 1) f().visible = true; else if (f.v) f().visible = false; }); P[k]?.forEach((f, i) => { f.v = i === n - 1; }); } }
