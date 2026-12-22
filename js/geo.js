// Geometri üretimi: hazır parçaları birleştirme (merge) ve yumuşak hatlı yontma (sculpt).
// Renk özniteliğinin 4. bileşeni: 0 mat, 0-1 metal parlaklığı, 2 kendinden ışıklı.
// Renk yazımına eklenen harf yüzey dokusunu seçer: '#7a4d2c/l' deri. Harfler KIND içinde; doku katmanları skin.js dosyasında.
import * as T from '../vendor/three.module.min.js';
import { memo } from './store.js';
import { L, SCALE } from './doku.js';

const M = new T.Matrix4(), Q = new T.Quaternion(), EU = new T.Euler(), V = new T.Vector3(), S = new T.Vector3(), C = new T.Color();
const { min, max, hypot, abs, exp, sqrt } = Math;
export const KIND = { s: 0, c: 1, l: 2, m: 3, z: 4, f: 5, r: 6, b: 7, h: 8, k: 9, w: 10 }; // ten, kumaş, deri, metal, zincir, kürk, taş, kemik, saç, pul, ıslak
let DEF = 1; // harfi olmayan rengin yüzeyi; yaratık başına değişir
export const surface = (k, fn) => { const o = DEF; DEF = KIND[k]; const r = fn(); DEF = o; return r; };
const kindOf = (col, m) => { const i = col.indexOf('/'); return m > 0.3 && m < 1.5 ? 3 : i > 0 ? KIND[col[i + 1]] : DEF; }, hex = (col) => (col[7] === '/' ? col.slice(0, 7) : col);

// Kenarları yumuşatılmış kutu
function softBox(w, h, d) {
  const b = min(w, h, d); if (b < 0.09) return new T.BoxGeometry(w, h, d);
  const r = min(0.09, b * 0.22), g = new T.BoxGeometry(w, h, d, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, H = [w / 2, h / 2, d / 2];
  for (let i = 0; i < p.count; i++) {
    const v = [p.getX(i), p.getY(i), p.getZ(i)], k = v.map((a, j) => (abs(abs(a) - H[j]) < 1e-4 ? Math.sign(a) : 0));
    // iç çizgileri kenara yaklaştır, köşeleri içeri al
    const q = v.map((a, j) => (k[j] ? k[j] * H[j] : Math.sign(a) * (H[j] - r))), e = k.filter(Boolean).length, s = e === 3 ? 0.5 : e === 2 ? 0.3 : 0;
    p.setXYZ(i, ...q.map((a, j) => a - k[j] * r * s));
    const N = [n.getX(i), n.getY(i), n.getZ(i)].map((a, j) => a + (e > 1 ? k[j] * 0.9 : 0)), l = hypot(...N); n.setXYZ(i, ...N.map((a) => a / l));
  }
  return g;
}
// Gürültüyle bozulmuş, yumuşak kaya
export const wob = (x, y, z) => Math.sin(x * 2.1 + y * 1.3) * 0.5 + Math.sin(y * 2.7 - z * 1.9 + 1) * 0.35 + Math.sin(z * 3.1 + x * 1.7 + 2) * 0.3;
function rock(r, seed = 0, det = 2) {
  let g = new T.IcosahedronGeometry(1, det); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i); let k = 1 + wob(x + seed, y + seed * 2, z - seed) * 0.2 + wob(x * 2.7 + seed, y * 2.7, z * 2.7) * 0.07;
    k = min(k, 1.12 - 0.12 * abs(Math.sin(seed + x * 2))); p.setXYZ(i, x * k * r, y * k * r, z * k * r);
  }
  return smooth(g);
}
function smooth(g) { // aynı konumdaki köşelerin normallerini ortalar
  g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, m = new Map(), key = (i) => `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`;
  for (let i = 0; i < p.count; i++) { const k = key(i), a = m.get(k) || [0, 0, 0]; a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); m.set(k, a); }
  for (let i = 0; i < p.count; i++) { const a = m.get(key(i)), l = hypot(...a) || 1; n.setXYZ(i, a[0] / l, a[1] / l, a[2] / l); }
  return g;
}
// Uçları yuvarlak, incelen çubuk (a'dan b'ye)
function rod(a, b, ra, rb, n = 7) {
  const l = hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1e-4, L = []; for (let i = 0; i <= 2; i++) { const t = i / 2 * Math.PI / 2; L.push(new T.Vector2(max(1e-5, Math.sin(t) * ra), -Math.cos(t) * ra)); } for (let i = 0; i <= 2; i++) { const t = i / 2 * Math.PI / 2; L.push(new T.Vector2(max(1e-5, Math.cos(t) * rb), l + Math.sin(t) * rb)); }
  const g = new T.LatheGeometry(L, n); Q.setFromUnitVectors(V.set(0, 1, 0), S.set((b[0] - a[0]) / l, (b[1] - a[1]) / l, (b[2] - a[2]) / l)); g.applyQuaternion(Q); g.translate(...a); return g;
}
// Kılıç ağzı: +z yönünde uzanır. l boy, w yarı genişlik, t yarı kalınlık, tp uca doğru daralma, cv yana kavis, gr oluk derinliği
function blade(l, w, t, tp = 0.75, cv = 0, gr = 0.45, tip = 0.2) {
  const X = [-1, -0.7, -0.3, -0.12, 0, 0.12, 0.3, 0.7, 1], Yk = [0, 0.62, 1, 1 - gr, 1 - gr, 1 - gr, 1, 0.62, 0], CU = [255, 190, 200, 70, 60, 70, 200, 190, 255], n = 12, P = [], cu = [];
  const at = (i, k, s) => { const u = i / n, z = u * (l + tip), q = z > l ? max(0, 1 - (z - l) / tip) : 1, W = w * (1 - (1 - tp) * min(1, z / l)) * (q ** 0.8), y = Yk[k] + (k > 2 && k < 6 && z > l * 0.8 ? gr * min(1, (z - l * 0.8) / (l * 0.12)) : 0); return [X[k] * W + cv * u * u, s * y * t * (0.35 + 0.65 * q) * (1 - 0.35 * u), z]; };
  for (const s of [1, -1]) for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) { const a = at(i, k, s), b = at(i + 1, k, s), c = at(i + 1, k + 1, s), d = at(i, k + 1, s), I = s > 0 ? [[a, k], [b, k], [c, k + 1], [a, k], [c, k + 1], [d, k + 1]] : [[a, k], [c, k + 1], [b, k], [a, k], [d, k + 1], [c, k + 1]]; for (const [v, e] of I) { P.push(...v); cu.push(CU[e]); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); g.userData.cu = cu; return g;
}
const K = {
  rod, blade, tory: (R, r, n = 26) => new T.TorusGeometry(R, r, 5, n).rotateX(Math.PI / 2),
  box: softBox, rock,
  cyl: (a, b, h, n = 12, open = false) => new T.CylinderGeometry(a, b, h, n, 1, open),
  cone: (r, h, n = 12) => new T.ConeGeometry(r, h, n),
  ball: (r, n = 14) => new T.SphereGeometry(r, n, Math.ceil(n * 0.7)),
  gem: (r) => new T.OctahedronGeometry(r, 0),
  tor: (r, t, n = 18) => new T.TorusGeometry(r, t, 7, n),
  cap: (r, h) => new T.CapsuleGeometry(r, h, 4, 10),
};

// ---------- Yüzey dokusu ----------
// Parçanın rengi ve biçimi hangi gerçek dokuyu taşıyacağını söyler; listede sekizinci sıradaki ad bunu geçersiz kılar (false: dokusuz)
const boyut = (kind, d) => (kind === 'box' ? d : kind === 'cyl' ? [d[0] * 2, d[2], d[0] * 2] : kind === 'cone' || kind === 'cap' ? [d[0] * 2, d[1], d[0] * 2] : [d[0] * 2, d[0] * 2, d[0] * 2]);
function surfaceOf(kind, dims, color, s, m) {
  if (m > 0.3 || kind === 'gem') return -1; const [R, G, B] = new T.Color(hex(color)).convertLinearToSRGB().toArray(), mx = max(R, G, B), mn = min(R, G, B), sat = mx ? (mx - mn) / mx : 0, d = mx - mn || 1, hue = (mx === R ? ((G - B) / d + 6) % 6 : mx === G ? (B - R) / d + 2 : (R - G) / d + 4) * 60, D = boyut(kind, dims).map((v, i) => v * s[i]), big = Math.max(...D);
  if (kind === 'rock') return sat < 0.35 ? L.kaya : -1; if (kind === 'cone' && D[0] > 1.6 && sat > 0.3) return hue > 6 && hue < 24 && sat > 0.6 ? L.kiremit : L.kumas; if (kind === 'ball' || kind === 'tor' || kind === 'cap' || kind === 'cone') return sat > 0.25 && hue > 15 && hue < 48 && mx < 0.62 && kind !== 'ball' ? L.ahsap : sat < 0.2 && big > 0.5 ? L.kaya : -1;
  if (sat < 0.22 && mx > 0.25 && mx < 0.8) return kind === 'box' && Math.min(...D) > 0.42 ? L.tas : L.kaya; if (hue > 12 && hue < 46 && sat > 0.22 && mx < 0.68) return L.ahsap; if (hue > 30 && hue < 55 && mx > 0.75 && big > 1.8 && sat < 0.45) return L.siva; if (kind === 'box' && big > 0.7 && Math.min(...D) < 0.13) return L.kumas; return -1;
}
// Parçanın kendi ekseninde metre ölçüsünde doku konumu: ahşabın damarı uzun kenar boyunca, taş ve kiremit yatay sıralar hâlinde
function texUV(t, kind, dims, s, lay, P, N, flip, seed, eks) {
  if (lay < 0) { for (let i = 0; i < P.length; i += 3) t.push(0, 0, 0); return; } const k = SCALE[lay], ou = seed * 0.37 % 1, ov = seed * 0.73 % 1, D = boyut(kind, dims).map((v, i) => v * s[i]), long = D[1] >= D[0] && D[1] >= D[2] ? 1 : D[0] >= D[2] ? 0 : 2, grain = lay === L.ahsap;
  for (let i = 0; i < P.length; i += 3) {
    const p = [P[i] * s[0], P[i + 1] * s[1], P[i + 2] * s[2]], a = [abs(N[i]), abs(N[i + 1]), abs(N[i + 2])]; let u, v;
    if (kind === 'cyl' || kind === 'cone' || kind === 'cap') { if (a[1] > 0.8) { u = p[0]; v = p[2]; } else { const r = Math.max(0.12, dims[0] * s[0]), n = Math.max(1, Math.round(6.2832 * r * k)); u = (Math.atan2(P[i], P[i + 2]) / 6.2832) * n / k; v = -p[1]; } }
    else { const f = eks ? eks[i / 3] : a[1] >= a[0] && a[1] >= a[2] ? 1 : a[0] >= a[2] ? 0 : 2, U = f === 0 ? 2 : 0, V = f === 1 ? 2 : 1; if (grain) { const g = f === long ? V : long, o = [0, 1, 2].find((q) => q !== f && q !== g); u = p[o]; v = p[g]; } else { u = p[U]; v = V === 2 ? p[2] * flip : -p[1]; } }
    t.push(u * k + ou, v * k + ov, lay + 1);
  }
}

// Yuvarlak kayada doku eksen değiştirirken üçgene yayılmasın diye sınırdaki köşeler ikiye ayrılır
function eksenAyir(g) {
  const P = g.attributes.position, N = g.attributes.normal, I = g.index?.array || Array.from({ length: P.count }, (_, i) => i), yer = (k) => `${Math.round(P.getX(k) * 500)},${Math.round(P.getY(k) * 500)},${Math.round(P.getZ(k) * 500)}`, p = [], n = [], e = [], out = [], M2 = new Map();
  for (let i = 0; i < I.length; i += 3) { const s = [0, 0, 0]; for (let j = 0; j < 3; j++) { const k = I[i + j]; s[0] += N.getX(k); s[1] += N.getY(k); s[2] += N.getZ(k); } const a = s.map(abs), f = a[1] >= a[0] && a[1] >= a[2] ? 1 : a[0] >= a[2] ? 0 : 2; for (let j = 0; j < 3; j++) { const k = I[i + j], q = yer(k) + f; let o = M2.get(q); if (o === undefined) { M2.set(q, (o = e.length)); p.push(P.getX(k), P.getY(k), P.getZ(k)); n.push(N.getX(k), N.getY(k), N.getZ(k)); e.push(f); } out.push(o); } }
  const r = new T.BufferGeometry(); r.setAttribute('position', new T.Float32BufferAttribute(p, 3)); r.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); r.setIndex(out); r.userData = { eks: e }; g.dispose(); return r;
}

export class Buf {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.k = []; this.t = []; }
  // [tür, boyutlar, renk, konum, dönüş, ölçek, metal]
  parts(list) {
    for (const [kind, dims, color, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], m = 0, tx] of list) {
      let g = K[kind](...dims); if (!this.sk) { const sc = s.length ? s : [s, s, s], ly = tx === false ? -1 : tx ? L[tx] : surfaceOf(kind, dims, color, sc, m); if (kind === 'rock' && ly >= 0) g = eksenAyir(g); texUV(this.t, kind, dims, sc, ly, g.attributes.position.array, g.attributes.normal.array, r[0] < 0 ? -1 : 1, this.p.length / 3 + p[0] * 3 + p[2], g.userData.eks); } M.compose(V.set(...p), Q.setFromEuler(EU.set(...r)), S.set(...(s.length ? s : [s, s, s]))); g.applyMatrix4(M);
      const a = g.attributes.position, n = g.attributes.normal, o = this.p.length / 3, kd = kindOf(color, m); C.set(hex(color)); g.computeBoundingBox(); const y0 = g.boundingBox.min.y, yh = max(0.01, g.boundingBox.max.y - y0);
      for (let i = 0; i < a.count; i++) {
        this.p.push(a.getX(i), a.getY(i), a.getZ(i)); this.n.push(n.getX(i), n.getY(i), n.getZ(i));
        const k = m > 1.5 ? 1 : 0.78 + 0.27 * min(1, (a.getY(i) - y0) / yh); this.c.push(C.r * k, C.g * k, C.b * k, m); this.k.push(kd, g.userData.cu?.[i] ?? 128, 0, 0);
      }
      if (g.index) for (const i of g.index.array) this.i.push(o + i); else for (let i = 0; i < a.count; i++) this.i.push(o + i);
      g.dispose();
    }
    return this;
  }
  add(b, x = 0, y = 0, z = 0, ry = 0, s = 1) {
    const o = this.p.length / 3, c = Math.cos(ry), n = Math.sin(ry);
    for (let i = 0; i < b.p.length; i += 3) { const a = b.p[i] * s, e = b.p[i + 2] * s; this.p.push(a * c + e * n + x, b.p[i + 1] * s + y, e * c - a * n + z); const f = b.n[i], g = b.n[i + 2]; this.n.push(f * c + g * n, b.n[i + 1], g * c - f * n); }
    if (b.w) { this.w ??= []; for (let i = 0; i < b.w.length; i++) if (b.w[i]) this.w[o * 3 + i] = b.w[i]; }
    if (!this.sk) { const q = b.p.length; if (b.t?.length === q) for (const v of b.t) this.t.push(v); else for (let i = 0; i < q; i++) this.t.push(0); } for (const v of b.c) this.c.push(v); for (const v of b.k) this.k.push(v); for (const v of b.i) this.i.push(o + v); return this;
  }
  geo() {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 4)); if (this.sk) g.setAttribute('kd', new T.Uint8BufferAttribute(this.k, 4)); else if (this.t.length === this.p.length) g.setAttribute('tuv', new T.Float32BufferAttribute(this.t, 3));
    g.setIndex(this.p.length / 3 > 65535 ? new T.Uint32BufferAttribute(this.i, 1) : new T.Uint16BufferAttribute(this.i, 1)); g.computeBoundingSphere(); return g;
  }
}
export const merge = (list) => new Buf().parts(list).geo();

// ---------- Yontma ----------
// İşaretli mesafe alanlarını yumuşakça kaynaştırır ve "surface nets" ile pürüzsüz yüzey çıkarır.
// ['s', merkez, [rx,ry,rz], renk, k, dönüş, metal]  elipsoit
// ['c', a, b, ra, rb, renk, k, metal]               uçları farklı kalınlıkta kapsül
// ['b', merkez, yarıBoy, yuvarlama, renk, k, dönüş, metal]  kutu
// ['t', merkez, R, r, renk, k, dönüş, metal]        halka
// ['-', parça]                                      oyma
// ['o', parça]                                      görünmez gölgeleyici
const rotInv = (r) => { if (!r) return null; M.makeRotationFromEuler(EU.set(...r)).transpose(); return Float64Array.from(M.elements); };
function compile(prims) {
  return prims.map((q) => {
    const sub = q[0] === '-'; if (sub) q = q[1]; const t = q[0];
    if (t === 'c') { const [, a, b, ra, rb, col, k = 0.04, m = 0] = q, d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], R = max(ra, rb); C.set(hex(col));
      return { kd: kindOf(col, m), t, a, d, l: d[0] ** 2 + d[1] ** 2 + d[2] ** 2 || 1e-6, ra, rb, k, m, sub, col: [C.r, C.g, C.b], lo: [0, 1, 2].map((i) => min(a[i], b[i]) - R), hi: [0, 1, 2].map((i) => max(a[i], b[i]) + R) }; }
    const [, p, A, B] = q, i = t === 's' ? 3 : 4, col = q[i], k = q[i + 1] ?? 0.04, rot = rotInv(q[i + 2]), m = q[i + 3] ?? 0; C.set(hex(col));
    const e = t === 's' ? max(...A) : t === 'b' ? hypot(...A) : A + B;
    return { kd: kindOf(col, m), t, p, A, B, k, rot, m, sub, col: [C.r, C.g, C.b], lo: p.map((v) => v - e), hi: p.map((v) => v + e) };
  });
}
function dist(q, x, y, z) {
  if (q.t === 'c') { const a = q.a, d = q.d, X = x - a[0], Y = y - a[1], Z = z - a[2], h = max(0, min(1, (X * d[0] + Y * d[1] + Z * d[2]) / q.l)), u = X - d[0] * h, v = Y - d[1] * h, w = Z - d[2] * h; return sqrt(u * u + v * v + w * w) - q.ra - (q.rb - q.ra) * h; }
  let X = x - q.p[0], Y = y - q.p[1], Z = z - q.p[2]; const r = q.rot;
  if (r) { const a = r[0] * X + r[4] * Y + r[8] * Z, b = r[1] * X + r[5] * Y + r[9] * Z; Z = r[2] * X + r[6] * Y + r[10] * Z; X = a; Y = b; }
  if (q.t === 's') { const A = q.A, a = X / A[0], b = Y / A[1], c = Z / A[2], k0 = sqrt(a * a + b * b + c * c), a1 = a / A[0], b1 = b / A[1], c1 = c / A[2], k1 = sqrt(a1 * a1 + b1 * b1 + c1 * c1); return k1 < 1e-6 ? -min(A[0], A[1], A[2]) : k0 * (k0 - 1) / k1; }
  if (q.t === 'b') { const a = abs(X) - q.A[0] + q.B, b = abs(Y) - q.A[1] + q.B, c = abs(Z) - q.A[2] + q.B, u = max(a, 0), v = max(b, 0), w = max(c, 0); return sqrt(u * u + v * v + w * w) + min(max(a, b, c), 0) - q.B; }
  const u = sqrt(X * X + Z * Z) - q.A; return sqrt(u * u + Y * Y) - q.B; // halka, y ekseni çevresinde
}
function field(P, x, y, z) {
  let f = 1e3;
  for (const q of P) { const d = dist(q, x, y, z), k = q.k; if (q.sub) { const h = max(k - abs(f + d), 0) / k; f = max(f, -d) + h * h * k * 0.25; } else { const h = max(k - abs(f - d), 0) / k; f = min(f, d) - h * h * k * 0.25; } }
  return f;
}
// Izgara 6 hücrelik bloklara bölünür. Her blokta yalnızca o bloğu etkileyebilecek parçalar hesaplanır,
// böylece çok parçalı ve ince hücreli modeller açılışı uzatmaz.
// Izgaranın çözemeyeceği kadar ince parçalar (perçin, şerit, bağcık) yontulmaz, keskin hazır geometri olarak eklenir.
const thin = (q, cell) => { if (q[0] === '-') return false; const t = q[0], k = t === 'c' ? q[6] ?? 0.04 : t === 's' ? q[4] ?? 0.04 : q[5] ?? 0.04, r = t === 'c' ? max(q[3], q[4]) : t === 's' ? min(...q[2]) : t === 'b' ? min(...q[2]) : q[3]; return (k <= 0.006 && r < cell * 1.12) || (t === 'c' && k <= 0.008 && min(q[3], q[4]) <= 0.006); };
const asPart = (q) => q[0] === 'c' ? ['rod', q.slice(1, 5), q[5], undefined, undefined, undefined, q[7]] : q[0] === 's' ? ['ball', [1, 9], q[3], q[1], q[5] || undefined, q[2], q[6]] : q[0] === 'b' ? ['box', q[2].map((v) => v * 2), q[4], q[1], q[6] || undefined, undefined, q[7]] : ['tory', [q[2], q[3]], q[4], q[1], q[6] || undefined, undefined, q[7]];
// Yontma sonucu cihazda saklanır (js/store.js): ikinci açılışta aynı model yeniden hesaplanmaz
export const sculpt = (prims, cell = 0.035) => memo(JSON.stringify([prims, cell, DEF]), () => carve(prims, cell), () => Object.assign(new Buf(), { sk: true }));
function carve(prims, cell) {
  const hid = compile(prims.filter((q) => q[0] === 'o').map((q) => q[1])); prims = prims.filter((q) => q[0] !== 'o');
  const fine = prims.filter((q) => thin(q, cell)); prims = prims.filter((q) => !thin(q, cell)).map((q) => q[0] === 'c' && min(q[3], q[4]) < cell * 0.5 ? [...q.slice(0, 3), max(q[3], cell * 0.5), max(q[4], cell * 0.5), ...q.slice(5)] : q);
  const P = compile(prims), body = P.filter((q) => !q.sub), pad = cell * 2.1, lo = [0, 1, 2].map((i) => min(...body.map((q) => q.lo[i])) - pad), hi = [0, 1, 2].map((i) => max(...body.map((q) => q.hi[i])) + pad), BS = 4;
  const nx = Math.ceil((hi[0] - lo[0]) / cell) + 1, ny = Math.ceil((hi[1] - lo[1]) / cell) + 1, nz = Math.ceil((hi[2] - lo[2]) / cell) + 1, F = new Float32Array(nx * ny * nz).fill(1), sx = 1, sy = nx, sz = nx * ny;
  const bx = Math.ceil(nx / BS), by = Math.ceil(ny / BS), near = [], R = cell * BS * 0.88;
  // Bir küreyi etkileyebilecek parçalar, işlem sırası korunarak
  const pickP = (Q, x, y, z, r, u0) => { let u = 1e3; for (const q of Q) { q.v = dist(q, x, y, z); if (!q.sub) u = min(u, q.v); } return u > r * 1.25 + u0 ? null : Q.filter((q) => (q.sub ? q.v < r * 1.3 + q.k + 0.03 : q.v < u + r * 2.5 + q.k)); };
  // İki kademeli eleme: önce 12, sonra 4 hücrelik bloklar
  for (let K = 0; K < nz; K += 12) for (let J = 0; J < ny; J += 12) for (let I = 0; I < nx; I += 12) {
    const Q = pickP(P, lo[0] + (I + 5.5) * cell, lo[1] + (J + 5.5) * cell, lo[2] + (K + 5.5) * cell, cell * 10.4, 0.12); if (!Q) continue;
    for (let k = K; k < min(nz, K + 12); k += BS) for (let j = J; j < min(ny, J + 12); j += BS) for (let i = I; i < min(nx, I + 12); i += BS) {
      const h = (BS - 1) / 2 * cell, L = pickP(Q, lo[0] + i * cell + h, lo[1] + j * cell + h, lo[2] + k * cell + h, R, 0.05); if (!L) continue; near[i / BS + (j / BS) * bx + (k / BS) * bx * by] = L;
      for (let c = k; c < min(nz, k + BS); c++) for (let b = j; b < min(ny, j + BS); b++) for (let a = i; a < min(nx, i + BS); a++) F[a + b * sy + c * sz] = field(L, lo[0] + a * cell, lo[1] + b * cell, lo[2] + c * cell);
    }
  }
  const id = new Int32Array(F.length).fill(-1), B = new Buf(), off = [0, sx, sy, sx + sy, sz, sz + sx, sz + sy, sz + sx + sy], E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], wide = []; B.sk = true;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = i + j * sy + k * sz; let m = 0; for (let c = 0; c < 8; c++) if (F[o + off[c]] < 0) m |= 1 << c; if (m === 0 || m === 255) continue;
    let X = 0, Y = 0, Z = 0, n = 0;
    for (const [a, b] of E) { const fa = F[o + off[a]], fb = F[o + off[b]]; if (fa < 0 === fb < 0) continue; const t = fa / (fa - fb); X += (a & 1) + ((b & 1) - (a & 1)) * t; Y += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; Z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    let x = lo[0] + (i + X / n) * cell, y = lo[1] + (j + Y / n) * cell, z = lo[2] + (k + Z / n) * cell; const e = 0.009, bi = (i / BS | 0) + (j / BS | 0) * bx + (k / BS | 0) * bx * by, L = near[bi] || P;
    const W = (wide[bi] ??= (() => { const h = (BS - 1) / 2 * cell, r = R + 0.2; const c = [lo[0] + (i / BS | 0) * BS * cell + h, lo[1] + (j / BS | 0) * BS * cell + h, lo[2] + (k / BS | 0) * BS * cell + h]; return (hid.length ? [...P, ...hid] : P).filter((q) => dist(q, ...c) < r * 1.25 + q.k); })());
    // Dört köşeli örnekleme: yön, uzaklık ve eğrilik aynı beş değerden çıkar
    const f0 = field(L, x, y, z), f1 = field(L, x + e, y - e, z - e), f2 = field(L, x - e, y - e, z + e), f3 = field(L, x - e, y + e, z - e), f4 = field(L, x + e, y + e, z + e);
    let gx = f1 - f2 - f3 + f4, gy = f3 + f4 - f1 - f2, gz = f2 + f4 - f1 - f3; const l = hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l; x -= gx * f0; y -= gy * f0; z -= gz * f0;
    const ao = max(0.4, 1 - 2.6 * max(0, 0.09 - field(W, x + gx * 0.09, y + gy * 0.09, z + gz * 0.09)) - 1.4 * max(0, 0.2 - field(W, x + gx * 0.2, y + gy * 0.2, z + gz * 0.2)));
    // Eğrilik: kenarlar aşınıp parlar, girintiler kirlenir. Gölgelendirici kd.y değerini kullanır
    const cu = max(0, min(255, 128 + (((f1 + f2 + f3 + f4) / 4 - f0) * 0.03 / (3 * e * e) - 0.1) * 330));
    let r = 0, g = 0, b = 0, w = 0, mt = 0, dm = 1e3, kd = 0; for (const q of L) if (!q.sub) { q.w = dist(q, x, y, z); if (q.w < dm) { dm = q.w; kd = q.kd; } } for (const q of L) if (!q.sub) { const u = exp(-(q.w - dm) * 240); r += q.col[0] * u; g += q.col[1] * u; b += q.col[2] * u; mt += q.m * u; w += u; }
    const s = ao * (0.94 + 0.08 * gy) / w; id[o] = B.p.length / 3; B.p.push(x, y, z); B.n.push(gx, gy, gz); B.c.push(r * s, g * s, b * s, mt / w); B.k.push(kd, cu, 0, 0);
  }
  const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; f ? B.i.push(a, b, c, a, c, d) : B.i.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = i + j * sy + k * sz, s = F[o] < 0;
    if (s !== F[o + sx] < 0) quad(id[o - sy - sz], id[o - sz], id[o], id[o - sy], s);
    if (s !== F[o + sy] < 0) quad(id[o - sx - sz], id[o - sx], id[o], id[o - sz], s);
    if (s !== F[o + sz] < 0) quad(id[o - sx - sy], id[o - sy], id[o], id[o - sx], s);
  }
  if (fine.length) {
    const o = B.p.length / 3; B.parts(fine.map(asPart)); const m = B.p.length / 3; // hazır parçalar da gövdenin kuytularında kararır
    for (let i = o; i < m; i++) { const a = i * 3, x = B.p[a], y = B.p[a + 1], z = B.p[a + 2], q = max(0.5, 1 - 5 * max(0, 0.06 - field(P, x + B.n[a] * 0.06, y + B.n[a + 1] * 0.06, z + B.n[a + 2] * 0.06))); if (B.c[i * 4 + 3] < 1.5) for (let c = 0; c < 3; c++) B.c[i * 4 + c] *= q; B.k[i * 4 + 1] = 165; }
  }
  return B;
}
// Yontulan gövdenin uzaklık alanı: kayış, plaka ve kaş gibi parçalar buna bakarak yüzeye oturur
export const fieldOf = (prims) => { const P = compile(prims.filter((q) => q[0] !== 'o' && !thin(q, 0.0165))); return (x, y, z) => field(P, x, y, z); };
export { kindOf, hex };
