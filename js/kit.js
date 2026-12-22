// Modelleme takımı: yontulmuş gövdenin üstüne keskin hatlı parçalar (levha, kayış, saç tutamı, boynuz, düğme) ekler.
// Bütün parçalar aynı tampona yazılır; renk koyuluğu, kenar aşınması ve gövdeye değen yerlerdeki gölge burada hesaplanır.
import * as T from '../vendor/three.module.min.js';
import { Buf, sculpt, fieldOf, wob, kindOf, hex } from './geo.js';
import { memo } from './store.js';

const { sin, cos, PI, min, max, abs, hypot, sqrt, sign } = Math, C = new T.Color(), C2 = new T.Color();
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const lerp = (a, b, t) => a + (b - a) * t, sm = (a, b, x) => { x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, clamp = (v, a = 0, b = 1) => max(a, min(b, v));
export const V3 = { sub, add, dot, cross, unit };
const EU = new T.Euler(), QU = new T.Quaternion(), VV = new T.Vector3();
export const turn = (r) => { const q = QU.setFromEuler(EU.set(...r)).clone(); return (v) => { VV.set(...v).applyQuaternion(q); return [VV.x, VV.y, VV.z]; }; };
// Noktalardan geçen yumuşak eğri (her boyutta dizi)
export const spline = (P) => (t) => {
  const n = P.length - 1, f = clamp(t) * n, i = min(n - 1, f | 0), u = f - i, a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(n, i + 2)];
  return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u * u * u));
};

// shell bir model adıysa gövde yontulmaz, yalnızca üstüne gelen parçalar üretilir (hazır modellerin giydirilmesi için)
export class Kit extends Buf {
  static shell = null;
  constructor() { super(); this.sk = true; this.F = null; }
  // Yontulmuş gövde; sonraki parçalar bunun yüzeyine oturabilir
  body(prims, cell) { if (!Kit.shell) this.add(sculpt(prims, cell)); this.F = fieldOf(prims); return this; }
  on(prims) { this.F = fieldOf(prims); return this; }
  // (açı, yükseklik) yönünden içeri ilerleyip yüzeyi bulur. Açı 0 öne, PI/2 sola bakar
  hit(a, y, off = 0, R = 0.5, cx = 0, cz = 0) { const d = [-sin(a), 0, -cos(a)]; let p = [cx - d[0] * R, y, cz - d[2] * R]; for (let i = 0; i < 40; i++) { const f = this.F(...p) - off; if (abs(f) < 4e-4 || (p[0] - cx) * d[0] + (p[2] - cz) * d[2] > 0) break; p = add(p, d, f * 0.9); } return p; }
  grad(p) { const e = 0.004, F = this.F, f = F(...p); return unit([F(p[0] + e, p[1], p[2]) - f, F(p[0], p[1] + e, p[2]) - f, F(p[0], p[1], p[2] + e) - f]); }
  stick(p, off = 0) { for (let i = 0; i < 5; i++) { const f = this.F(...p) - off; if (abs(f) < 4e-4) break; p = add(p, this.grad(p), -f); } return p; }
  // Köşe ekle: konum, normal, renk, koyuluk, aşınma
  v(p, n, col, k, cu, m, kd, w, su = 0, sv = 0) { const i = this.p.length / 3; this.p.push(...p); this.n.push(...n); this.c.push(col.r * k, col.g * k, col.b * k, m); this.k.push(kd, clamp(cu, 0, 255), su, sv); if (w) { this.w ??= []; for (let j = 0; j < 3; j++) if (w[j]) this.w[i * 3 + j] = w[j]; } return i; }
  shade(p, n) { // gövdeye yakınlık gölgesi ve boya dalgalanması
    let k = 1 + 0.06 * wob(p[0] * 17, p[1] * 17, p[2] * 17); if (this.F && this.p.length < 4e5) { const a = this.F(p[0] + n[0] * 0.05, p[1] + n[1] * 0.05, p[2] + n[2] * 0.05); k *= max(0.42, 1 - 6.5 * max(0, 0.05 - a)); } return k;
  }
  // Levha. f(u, v) -> [x, y, z]. o: c renk, m metal, t kalınlık, nu, nv bölme, cl u yönünde kapalı, r [u0, u1, v0, v1] kenar şeridi payı,
  // lip şerit kabartması, tc/tm şerit rengi, sh [üst, alt] koyuluk, bk arka yüz, w(u, v, p) kemik ağırlığı, o merkez (dış yönü bulmak için)
  sheet(f, o) {
    const { c, m = 0, t = 0.01, nu = 10, nv = 8, cl = false, r = [0, 0, 0, 0], lip = 0.004, tc = c, tm = m, sh = [1, 1], bk = true, ao = true, wear = 1, bc = null } = o, D = 0.012;
    const ax = (n, a, b) => { const L = []; if (a) L.push(0, a, a + D); if (b) L.push(1 - b - D, 1 - b, 1); const lo = a ? a + D : 0, hi = b ? 1 - b - D : 1; for (let i = 0; i <= n; i++) { const q = lo + (hi - lo) * i / n; if (!L.some((x) => abs(x - q) < 1e-4)) L.push(q); } return L.sort((x, y) => x - y); };
    const U = ax(nu, cl ? 0 : r[0], cl ? 0 : r[1]), W = ax(nv, r[2], r[3]), nU = U.length, nV = W.length, id = (i, j) => (cl && i === nU - 1 ? 0 : i) + j * nU;
    const base = [], N = []; for (let j = 0; j < nV; j++) for (let i = 0; i < nU; i++) base.push(f(U[i], W[j]));
    const rimAt = (i, j) => (!cl && ((r[0] && U[i] <= r[0] + 1e-6) || (r[1] && U[i] >= 1 - r[1] - 1e-6))) || (r[2] && W[j] <= r[2] + 1e-6) || (r[3] && W[j] >= 1 - r[3] - 1e-6);
    const at = (B, i, j) => B[id(cl ? (i + nU - 1) % (nU - 1) : clamp(i, 0, nU - 1), clamp(j, 0, nV - 1))];
    const nor = (B) => { const R = []; for (let j = 0; j < nV; j++) for (let i = 0; i < nU; i++) { let n = cross(sub(at(B, i + 1, j), at(B, i - 1, j)), sub(at(B, i, j + 1), at(B, i, j - 1))); if (hypot(...n) < 1e-9) { const q = j < nV / 2 ? 1 : -1; n = [0, 0, 0]; for (let k = 0; k < nU; k++) n = add(n, cross(sub(at(B, k + 1, j + q), at(B, k - 1, j + q)), sub(at(B, k, j + (q > 0 ? 1 : 0)), at(B, k, j + (q > 0 ? 0 : -1))))); } R.push(unit(n)); } return R; };
    let n0 = nor(base); const mid = id(nU >> 1, nV >> 1), cc = o.o || [0, base[mid][1], 0], s = o.flip ? -sign(dot(n0[mid], sub(base[mid], cc)) || 1) : sign(dot(n0[mid], sub(base[mid], cc)) || 1);
    const P = base.map((p, q) => { const i = q % nU, j = (q / nU) | 0, e = rimAt(i, j) ? lip : 0; return e ? add(p, n0[q], s * e) : p; }), Nn = nor(P).map((n) => (s < 0 ? [-n[0], -n[1], -n[2]] : n));
    C.set(hex(c)); C2.set(hex(tc)); const kd = kindOf(c, m), kt = kindOf(tc, tm), wt = o.w && P.map((p, q) => o.w(U[q % nU], W[(q / nU) | 0], p)), S = [];
    const F = P.map((p, q) => {
      const i = q % nU, j = (q / nU) | 0, rm = rimAt(i, j), brd = (!cl && (i === 0 || i === nU - 1)) || j === 0 || j === nV - 1, n = Nn[q]; let h = 0, L = [0, 0, 0], g = 0;
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const z = at(P, i + a, j + b), d = sub(z, p), l = dot(d, d); if (l > 1e-10) { h += l; L = add(L, d); g++; } }
      const k = g ? -dot(L, n) / g * 4 / (h / g + 1e-7) : 0; let cu = brd ? 128 + 95 * wear : clamp(122 + k * 1.3, 30, 210); if (rm && !brd) cu = max(cu, 165);
      const co = (ao ? this.shade(p, n) : 1) * (cu < 112 ? 1 - (112 - cu) / 160 : 1) * lerp(sh[0], sh[1], W[j]) * (o.kf ? o.kf(U[i], W[j]) : 1); S.push([co, cu]);
      return this.v(p, n, rm ? C2 : C, co, cu, rm ? tm : m, rm ? kt : kd, wt?.[q]);
    });
    const quad = (a, b, d, e, fl) => (fl ? this.i.push(a, d, b, b, d, e) : this.i.push(a, b, d, b, e, d)), fl = s < 0; // a (i,j) b (i+1,j) d (i,j+1) e (i+1,j+1)
    for (let j = 0; j < nV - 1; j++) for (let i = 0; i < nU - 1; i++) quad(F[id(i, j)], F[id(i + 1, j)], F[id(i, j + 1)], F[id(i + 1, j + 1)], fl);
    const back = P.map((p, q) => add(p, Nn[q], -t)), bC = bc ? new T.Color(hex(bc)) : C;
    if (bk) { const B = back.map((p, q) => this.v(p, Nn[q].map((x) => -x), bC, 0.5 * S[q][0], 110, bc ? 0 : m, bc ? kindOf(bc, 0) : kd, wt?.[q])); for (let j = 0; j < nV - 1; j++) for (let i = 0; i < nU - 1; i++) quad(B[id(i, j)], B[id(i + 1, j)], B[id(i, j + 1)], B[id(i + 1, j + 1)], !fl); }
    const edge = (L, inn) => { let pr = null; for (let k = 0; k < L.length; k++) { const q = L[k], i = q % nU, j = (q / nU) | 0, o2 = unit(sub(P[q], P[inn[k]])), rm = rimAt(i, j), A = [this.v(P[q], o2, rm ? C2 : C, S[q][0] * 0.95, 215, rm ? tm : m, rm ? kt : kd, wt?.[q]), this.v(back[q], o2, rm ? C2 : C, S[q][0] * 0.6, 120, rm ? tm : m, rm ? kt : kd, wt?.[q])]; if (pr) { const e1 = sub(P[q], P[L[k - 1]]), e2 = sub(back[q], P[q]), ok = dot(cross(e1, e2), o2) > 0; ok ? this.i.push(pr[0], A[0], A[1], pr[0], A[1], pr[1]) : this.i.push(pr[0], A[1], A[0], pr[0], pr[1], A[1]); } pr = A; } };
    if (t > 0) { const row = (j) => Array.from({ length: nU }, (_, i) => id(i, j)), col = (i) => Array.from({ length: nV }, (_, j) => id(i, j)); if (!o.no0) edge(row(0), row(1)); if (!o.no1) edge(row(nV - 1), row(nV - 2)); if (!cl) { edge(col(0), col(1)); edge(col(nU - 1), col(nU - 2)); } }
    return this;
  }
  // Gövde yüzeyine oturan yama. g(u, v) -> [açı, yükseklik]
  patch(g, o) { const l = o.up ?? 0.006; return this.sheet((u, v) => { const [a, y, e = 0] = g(u, v); return this.hit(a, y, l + e, o.R, o.cx, o.cz); }, { bk: false, t: l + 0.004, ...o }); }
  // Yüzeyde kayış. P: [açı, yükseklik] noktaları, w genişlik
  band(P, o) {
    const S = spline(P), w = o.wd || 0.03, R = o.r0 || 0.16, W = typeof w === 'function' ? w : () => w;
    return this.patch((u, v) => { const a = S(max(0, u - 0.02)), b = S(min(1, u + 0.02)), c = S(u); let dx = (b[0] - a[0]) * R, dy = b[1] - a[1]; const l = hypot(dx, dy) || 1; dx /= l; dy /= l; const k = (v - 0.5) * W(u); return [c[0] - dy * k / R, c[1] + dx * k, c[2] || 0]; }, { nu: 14, nv: 2, ...o });
  }
  ring(y, w, o) { return this.patch((u, v) => [u * 2 * PI, (typeof y === 'function' ? y(u * 2 * PI) : y) + (0.5 - v) * w], { cl: true, nu: 24, nv: 3, ...o }); }
  // Saç ya da kürk tutamı: dört noktalı eğri boyunca yassı, ucu sivri. n dışa bakan yön
  lock(P, w, o) {
    const { c, c2 = c, n = 6, t = 0.42, up = [0, 1, 0], root = 0.6, tip = 1.1, m = 0, full = 0.5 } = o, X = P.length === 4 ? (u) => { const a = 1 - u; return [0, 1, 2].map((i) => a * a * a * P[0][i] + 3 * a * a * u * P[1][i] + 3 * a * u * u * P[2][i] + u * u * u * P[3][i]); } : spline(P), Q = [[-1, 0], [-0.62, 0.72], [0, 1.08], [0.62, 0.72], [1, 0], [0, -0.7]], K = Q.length, L = []; C.set(hex(c)); C2.set(hex(c2)); const A = C.clone(), B = C2.clone(), kd = kindOf(c, m), T0 = new T.Color(), s0 = 4 + abs(P[0][0] * 9173 + P[0][2] * 7411) % 90;
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = X(u), d = unit(sub(X(min(1, u + 0.03)), X(max(0, u - 0.03)))), s = unit(cross(d, up)), h = cross(s, d), W = w * (u < full ? lerp(o.w0 ?? 0.75, 1, sin(u / full * PI / 2)) : Math.pow(max(0, 1 - (u - full) / (1 - full)), 0.72)); T0.copy(A).lerp(B, u);
      const sg = 1; L.push(Q.map(([x, y]) => { const q = add(add(p, s, x * W), h, y * W * t * sg), nn = unit(add(add([0, 0, 0], s, x * 0.75), h, y * 1.25)); return this.v(q, nn, T0, lerp(root, tip, Math.pow(u, 0.6)) * (y < 0 ? 0.55 : 1) * (0.94 + 0.12 * abs(sin(p[0] * 90 + p[2] * 70))), abs(x) === 1 ? 118 : y > 1 ? 175 : 125, m, kd, o.w?.(u, 0, q), s0 + (x + 1) * 70, 6 + u * 240); }));
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < K; k++) { const a = L[i][k], b = L[i][(k + 1) % K], d = L[i + 1][k], e = L[i + 1][(k + 1) % K]; this.i.push(a, b, d, b, e, d); }
    return this;
  }
  // Boru: eğri boyunca değişen kalınlık (boynuz, dal, dokunaç, kök). R: yarıçap dizisi ya da işlev
  tube(P, R, o) {
    const { c, c2 = c, n = 10, k = 8, m = 0, m2 = m, cl = false, sq = 1, cap = true, ridge = 0, sh = [0.8, 1.05], up = [0.13, 1, 0.21] } = o, X = typeof P === 'function' ? P : spline(P), Rf = typeof R === 'function' ? R : ((q) => (u) => q(u)[0])(spline(R.map((v) => [v]))), A = new T.Color(hex(c)), B = new T.Color(hex(c2)), T0 = new T.Color(), kd = kindOf(c, m), L = []; let ref = up;
    for (let i = 0; i <= n; i++) {
      const u = i / n, p = X(cl ? u % 1 : u), d = unit(cl ? sub(X((u + 0.02) % 1), X((u + 0.98) % 1)) : sub(X(min(1, u + 0.02)), X(max(0, u - 0.02)))), s = unit(cross(d, ref)), h = cross(s, d); if (!cl) ref = h; const r = Rf(u) * (1 + (ridge ? ridge * (i % 2 ? 1 : -1) : 0)); T0.copy(A).lerp(B, u);
      L.push(Array.from({ length: k }, (_, j) => { const a = j / k * 2 * PI, x = cos(a), y = sin(a) * sq, nn = unit(add(add([0, 0, 0], s, x * sq), h, sin(a))); const q = add(add(p, s, x * r), h, y * r); return this.v(q, nn, T0, lerp(sh[0], sh[1], u) * this.shade(q, nn), ridge ? (i % 2 ? 190 : 70) : 128, lerp(m, m2, u), kd, o.w?.(u, j / k, q)); }));
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = L[i][j], b = L[i][(j + 1) % k], d = L[i + 1][j], e = L[i + 1][(j + 1) % k]; this.i.push(a, d, b, b, d, e); }
    if (cap && !cl) for (const [i, q] of [[0, 0], [n, 1]]) { const p = X(q), d = unit(sub(X(min(1, q + 0.02)), X(max(0, q - 0.02)))), e = add(p, d, (q ? 1 : -1) * Rf(q) * 0.6), z = this.v(e, d.map((x) => (q ? x : -x)), q ? B : A, sh[q], 170, q ? m2 : m, kd, o.w?.(q, 0, e)); for (let j = 0; j < k; j++) q ? this.i.push(L[i][j], z, L[i][(j + 1) % k]) : this.i.push(L[i][j], L[i][(j + 1) % k], z); }
    return this;
  }
  // Yuvarlatılmış kütle: e 1 küre, 0.3 köşeleri yumuşak kutu
  blob(p, R, o) {
    const { c, m = 0, e = 0.35, n = 12, k = 8, rot = null, sh = [1.05, 0.7] } = o, T1 = rot && turn(rot), pw = (v, q) => sign(v) * Math.pow(abs(v), q), L = []; C.set(hex(c)); const A = C.clone(), kd = kindOf(c, m);
    for (let j = 0; j <= k; j++) { const b = PI / 2 - j / k * PI; L.push(Array.from({ length: n }, (_, i) => { const a = (i + 0.5) / n * 2 * PI, x = [pw(cos(b), e) * pw(sin(a), e), pw(sin(b), e), pw(cos(b), e) * pw(cos(a), e)]; let q = x.map((v, z) => v * R[z]), nn = unit([pw(cos(b), 2 - e) * pw(sin(a), 2 - e) / R[0], pw(sin(b), 2 - e) / R[1], pw(cos(b), 2 - e) * pw(cos(a), 2 - e) / R[2]]); if (T1) { q = T1(q); nn = T1(nn); } q = add(q, p); const ed = [...x].map(abs).sort()[1]; return this.v(q, nn, A, m > 1.5 ? 1 : lerp(sh[0], sh[1], j / k) * this.shade(q, nn), e < 0.7 && ed > 0.86 ? 200 : 128, m, kd, o.w?.(0, 0, q)); })); }
    for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) { const a = L[j][i], b = L[j][(i + 1) % n], d = L[j + 1][i], z = L[j + 1][(i + 1) % n]; this.i.push(a, d, b, b, d, z); }
    return this;
  }
  stud(p, r, c, m = 1, o) { return this.blob(p, [r, r, r], { c, m, e: 1, n: 8, k: 5, ...o }); }
  raw(list) { this.parts(list); return this; }
  // Parçayı sola ve sağa birer kez ekler
  sym(fn) { const k = new Kit(); k.F = this.F; fn(k); return this.add(k).add(mirror(k)); }
}
export function mirror(b) {
  const o = new Kit(); o.F = b.F; o.p = b.p.map((v, i) => (i % 3 ? v : -v)); o.n = b.n.map((v, i) => (i % 3 ? v : -v)); o.c = b.c; o.k = b.k; o.i = []; for (let i = 0; i < b.i.length; i += 3) o.i.push(b.i[i], b.i[i + 2], b.i[i + 1]);
  if (b.w) { o.w = []; for (let i = 0; i < b.w.length; i += 3) { if (b.w[i]) o.w[i] = b.w[i]; if (b.w[i + 2]) o.w[i + 1] = b.w[i + 2]; if (b.w[i + 1]) o.w[i + 2] = b.w[i + 1]; } } return o;
}
// Hazır modeli cihazda saklar; anahtar modelin adıdır. Model değişirse store.js içindeki VER artırılır
export const kit = (key, fn) => memo((Kit.shell ? Kit.shell + ':' : 'kit:') + key, () => { const k = new Kit(); fn(k); k.F = null; return k; }, () => { const k = new Kit(); return k; });
export { sin, cos, PI, min, max, abs, hypot, sqrt };
