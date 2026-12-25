// Model dosyasını açan hesap: ayrı bir işlemci çekirdeğinde (isci.js) çalışır, orası yoksa oyunun içinde.
// Yalnız sayılarla uğraşır; ekran kartına ve sahneye dokunmaz.
import { gunzip } from './ac.js';
const { max, min, round } = Math;
const KINDS = { h: Int16Array, H: Uint16Array, b: Int8Array, B: Uint8Array, f: Float32Array };
// Farkları toplayıp özgün dizi sırasına döndürür
function dizi(b, [o, N, t, n]) {
  const a = new KINDS[t](N); if (N % n) n = 1; const V = N / n;
  if (a.BYTES_PER_ELEMENT === 1) { for (let c = 0, q = o; c < n; c++) for (let v = 0, k = c; v < V; v++, k += n) a[k] = b[q++]; return a; }
  for (let c = 0, q = o; c < n; c++) for (let v = 0, w = 0, k = c; v < V; v++, q++, k += n) { const z = b[q] | (b[q + N] << 8); w = (w + ((z >> 1) ^ -(z & 1))) | 0; a[k] = w; } return a;
}
// Dosyanın bütün içeriği: başlık, köşe dizileri, yüzey tabloları ve kartın okuyacağı kaplama
export async function ac(z, kind, yalnizKaplama) {
  const b0 = await gunzip(z), n = new DataView(b0.buffer, b0.byteOffset).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(b0.subarray(4, 4 + n))), b = b0.subarray(4 + n), arr = (q) => dizi(b, q), D = { h, mips: kapla(b, h.tex, kind) }; if (yalnizKaplama) return D;
  D.p = Float32Array.from(arr(h.p), (v) => v / 10000); D.F = {}; for (const f in h.F || {}) D.F[f] = tablo(arr(h.F[f].r), h.F[f].y);
  for (const k of ['nr', 'u', 'b', 'w', 'i']) D[k] = arr(h[k]); D.m = h.m && arr(h.m); D.z = h.z && arr(h.z); if (h.J?.footR && !h.P) feet(D); return D;
}
// Yeni karakter dosyası (araclar/karakter/paketle.mjs): zırh takımı G, baş K, kaplama ve ayrıntı resmi. Başlık h içinde parçaların listesi durur
export async function acy(z, kind, yalnizKaplama) {
  const b0 = await gunzip(z), n = new DataView(b0.buffer, b0.byteOffset).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(b0.subarray(4, 4 + n))), b = b0.subarray(4 + n), D = { h, mips: kapla(b, h.tex, kind), ek: b.slice(h.ek[0], h.ek[0] + h.ek[1]) }; if (yalnizKaplama) return D;
  for (const g of ['G', 'K']) { const o = (D[g] = {}); for (const a in h[g]) o[a] = dizi(b, h[g][a]); o.p = Float32Array.from(o.p, (v) => v / 10000); } return D;
}
// Hareket dosyası: her hareketin karelerinde 22 kemiğin yönü (dört sayı) ve kalçanın yeri (üç sayı)
export async function acHareket(z) { const b0 = await gunzip(z), n = new DataView(b0.buffer, b0.byteOffset).getUint32(0, false), h = JSON.parse(new TextDecoder().decode(b0.subarray(4, 4 + n))), b = b0.subarray(4 + n); for (const k in h.klip) { const c = h.klip[k]; c.d = dizi(b, [c.o, c.n * 91, 'h', 91]); } return h; }
// Kaplama verisi: önce bütün blokların renkleri, sonra piksel seçimleri. Telefonlar ETC biçimini doğrudan okur,
// masaüstü kartlar için aynı bloklar BC1 biçimine, ikisi de yoksa düz resme çevrilir
const MOD = [[2, 8], [5, 17], [9, 29], [13, 42], [18, 60], [24, 80], [33, 106], [47, 183]], cl = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
function kapla(b, [at, w0, h0, n], K) {
  let N = 0; for (let i = 0; i < n; i++) N += max(1, (w0 >> i) + 3 >> 2) * max(1, (h0 >> i) + 3 >> 2);
  const A = b.subarray(at, at + N * 4), B = b.subarray(at + N * 4, at + N * 8), mips = []; let q = 0;
  for (let i = 0; i < n; i++) {
    const w = max(1, w0 >> i), h = max(1, h0 >> i), bw = w + 3 >> 2, bh = h + 3 >> 2, c = bw * bh; if (K === 'duz') { mips.push({ data: duz(A, B, q, w, h, bw), width: w, height: h }); q += c; continue; }
    const o = new Uint8Array(c * 8); for (let j = 0, d = 0; j < c; j++, d += 8) { const s = (q + j) * 4; if (K === 'etc') { o[d] = A[s]; o[d + 1] = A[s + 1]; o[d + 2] = A[s + 2]; o[d + 3] = A[s + 3]; o[d + 4] = B[s]; o[d + 5] = B[s + 1]; o[d + 6] = B[s + 2]; o[d + 7] = B[s + 3]; } else bc(A, B, s, o, d); }
    mips.push({ data: o, width: w, height: h }); q += c;
  }
  return mips;
}
const taban = (A, s) => [A[s], A[s + 1], A[s + 2]].map((v) => { const c = v >> 3; return (c << 3) | (c >> 2); });
function bc(A, B, s, o, d) {
  const [r, g, b] = taban(A, s), m = MOD[A[s + 3] >> 5][1], f = (k) => (cl(r + k) * 31 / 255 + 0.5 | 0) << 11 | (cl(g + k) * 63 / 255 + 0.5 | 0) << 5 | (cl(b + k) * 31 / 255 + 0.5 | 0), c0 = f(m), c1 = f(-m), hi = B[s] << 8 | B[s + 1], lo = B[s + 2] << 8 | B[s + 3];
  o[d] = c0 & 255; o[d + 1] = c0 >> 8; o[d + 2] = c1 & 255; o[d + 3] = c1 >> 8; if (c0 === c1) return;
  for (let y = 0; y < 4; y++) { let v = 0; for (let x = 0; x < 4; x++) { const i = x * 4 + y, e = (hi >> i & 1) << 1 | (lo >> i & 1); v |= [2, 0, 3, 1][e] << x * 2; } o[d + 4 + y] = v; }
}
function duz(A, B, q, w, h, bw) {
  const o = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const s = (q + (y >> 2) * bw + (x >> 2)) * 4, t = MOD[A[s + 3] >> 5], i = (x & 3) * 4 + (y & 3), hi = (B[s] << 8 | B[s + 1]) >> i & 1, lo = (B[s + 2] << 8 | B[s + 3]) >> i & 1, m = (hi ? -1 : 1) * t[lo], d = (y * w + x) * 4; for (let c = 0; c < 3; c++) { const v = A[s + c] >> 3; o[d + c] = cl((v << 3 | v >> 2) + m); } o[d + 3] = 255; } return o;
}
// Dosyalarda ayak baldıra bağlıdır. Burada ayak bileği eklemi eklenir: bileğin altındaki köşeler yumuşak geçişle ayağa bağlanır
function feet(D) {
  const { h, p } = D, b = (D.b = Uint8Array.from(D.b)), w = (D.w = Uint8Array.from(D.w)); if (h.bones.includes('footR')) return; let toe = 0, heel = 0;
  for (const S of ['R', 'L']) {
    const s = h.bones.indexOf('shin' + S), f = h.bones.push('foot' + S) - 1, [, y0, z0] = h.J['foot' + S];
    for (let v = 0; v < w.length; v += 4) for (let j = 0; j < 4; j++) if (b[v + j] === s && w[v + j]) {
      const y = p[v / 4 * 3 + 1], z = p[v / 4 * 3 + 2] - z0, q = max(0, min(1, (y0 + 0.035 - y) / 0.06)), t = q * q * (3 - 2 * q); if (t <= 0) break; if (y < y0 - 0.02) { toe = max(toe, z); heel = max(heel, -z); }
      if (t > 0.97) { b[v + j] = f; break; } let o = 0; for (let i = 1; i < 4; i++) if (w[v + i] < w[v + o]) o = i; if (o === j) break; const g = round(w[v + j] * t); w[v + j] -= g + (w[v + o] ? -w[v + o] : 0); b[v + o] = f; w[v + o] = g; break;
    }
  }
  h.toe = min(0.24, toe); h.heel = min(0.14, heel);
}
// Yüzey tablosu: (açı, yükseklik) yönünde eksenden yüzeye uzaklık. Zırh pürüze takılmasın diye biraz şişirilip yumuşatılır
export function tablo(r, [y0, y1, ny]) {
  const NA = r.length / ny; let G = Float32Array.from(r, (v) => v / 10000); const at = (g, i, j) => g[max(0, min(ny - 1, j)) * NA + (i + NA) % NA];
  G = G.map((_, q) => { const i = q % NA, j = (q / NA) | 0; return max(at(G, i, j), at(G, i - 1, j) * 0.99, at(G, i + 1, j) * 0.99, at(G, i, j - 1) * 0.985, at(G, i, j + 1) * 0.985); });
  for (let t = 0; t < 2; t++) G = G.map((_, q) => { const i = q % NA, j = (q / NA) | 0; return (at(G, i, j) * 2 + at(G, i - 1, j) + at(G, i + 1, j) + at(G, i, j - 1) + at(G, i, j + 1)) / 6; });
  return { G, NA, y0, y1, ny };
}
// At dosyası: gövde G, saç S, takım K ve yürüyüş kayıtları (kare başına her kemiğin dönüşü ve yeri)
export async function atCoz(z) {
  const b0 = await gunzip(z), n = new DataView(b0.buffer, b0.byteOffset).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(b0.subarray(4, 4 + n))), b = b0.subarray(4 + n), D = { ...h, sirt: h.kemik.indexOf('Horse_Spine_1') }, ix = (...L) => L.map((k) => h.kemik.indexOf('Horse_' + k));
  for (const g of ['G', 'S', 'K']) { const q = (D[g] = { l: h[g].l }); for (const a in h[g]) if (a !== 'l') q[a] = dizi(b, h[g][a]); q.p = Float32Array.from(q.p, (v) => v / 10000); }
  D.klip = {}; for (const k in h.klip) { const c = h.klip[k], a = Float32Array.from(dizi(b, c.d)); for (let i = 0; i < a.length; i++) a[i] /= i % 7 < 4 ? 16000 : 10000; D.klip[k] = { sn: c.sn, n: c.n, v: c.v, a }; }
  D.boyun = [ix('Neck'), ix('Neck_1'), ix('Neck_2'), ix('Head', 'ear_R', 'ear_2_R', 'ear_L', 'ear_2_L')]; return D;
}
// Canlı dosyası (araclar/canli/paketle3.mjs): tek ağ, üç ayrıntı düzeyi, kaplama ve türün kendi hareketleri
export async function acCanli(z, kind, yalnizKaplama) {
  const b0 = await gunzip(z), n = new DataView(b0.buffer, b0.byteOffset).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(b0.subarray(4, 4 + n))), b = b0.subarray(4 + n), D = { h, mips: kapla(b, h.tex, kind) }; if (yalnizKaplama) return D;
  D.p = Float32Array.from(dizi(b, h.p), (v) => v / h.ol); for (const k of ['nr', 'u', 'x', 'b', 'w', 'i']) D[k] = dizi(b, h[k]); D.klip = klipAc(h, b); return D;
}
const klipAc = (h, b) => { const o = {}; for (const a in h.klip) { const c = h.klip[a]; o[a] = { sn: c.sn, v: c.v, n: c.n, q: dizi(b, c.q), r: Float32Array.from(dizi(b, c.r), (v) => v / h.ol) }; } return o; };
export async function acHaller(z) { const b0 = await gunzip(z), n = new DataView(b0.buffer, b0.byteOffset).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(b0.subarray(4, 4 + n))); h.klip = klipAc(h, b0.subarray(4 + n)); return h; }
