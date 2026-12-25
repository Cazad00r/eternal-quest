// Yeni karakter paketleyicisi: her parçayı ayrı ayrı sadeleştirir (üç ayrıntı düzeyi), sayıları küçültür, tek dosyada toplar.
// Kullanım: node paketle.mjs <ham klasörü> <çıktı .k> <ktx programı>
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { MeshoptSimplifier as S, MeshoptEncoder as E } from 'meshoptimizer';
const [kl, cik, ktx] = process.argv.slice(2); await S.ready; await E.ready;
const h = JSON.parse(readFileSync(join(kl, 'h.json'))), vb = readFileSync(join(kl, 'v.bin')), ab = vb.buffer.slice(vb.byteOffset, vb.byteOffset + vb.length), al = ([o, n], T) => new T(ab, o, n);
const HATA = [+(process.env.H0 || 0.0011), 0.0045, 0.012], toplam = [0, 0, 0], O = { p: [], nr: [], u: [], x: [], b: [], w: [], i: [] }; let vN = 0, iN = 0; const blok = [];
const sade = (F, V, A, n, hata) => { const L = new Uint8Array(V.length / 3); let I = F, son = F; [son] = S.simplifyWithAttributes(I, V, 3, A, 7, [0.35, 0.35, 0.35, 0.25, 0.25, 0.5, 0.25], L, 0, hata, ['ErrorAbsolute', 'Prune']); return son; };
for (const q of h.blok) {
  const V = al(q.V, Float32Array), N = al(q.N, Float32Array), U = al(q.U, Float32Array), X = al(q.A, Float32Array), b = al(q.b, Uint8Array), w = al(q.w, Uint8Array), F = al(q.F, Uint32Array), n = V.length / 3, A = new Float32Array(n * 7);
  for (let v = 0; v < n; v++) { for (let k = 0; k < 3; k++) A[v * 7 + k] = N[v * 3 + k] * 0.02; A[v * 7 + 3] = U[v * 2] * 0.12; A[v * 7 + 4] = U[v * 2 + 1] * 0.12; A[v * 7 + 5] = X[v * 2] * 0.012; A[v * 7 + 6] = X[v * 2 + 1] * 0.008; }
  const L = HATA.map((e) => sade(F, V, A, n, e)), yeni = new Int32Array(n).fill(-1); let s = 0; const kay = { t: q.t, g: q.g[0], m: q.m, v: vN, l: [] };
  L.forEach((I, d) => { const J = new Uint32Array(I); if (J.length) { const [remap, uniq] = E.reorderMesh(J, true, false), geri = new Uint32Array(uniq); for (let v = 0; v < remap.length; v++) if (remap[v] !== 0xffffffff) geri[remap[v]] = v; for (let k = 0; k < J.length; k++) J[k] = geri[J[k]]; } for (const v of J) if (yeni[v] < 0) yeni[v] = s++; O.i.push(Uint32Array.from(J, (v) => yeni[v] + vN)); kay.l.push([iN, J.length]); iN += J.length; toplam[d] += J.length / 3; });
  const p = new Int16Array(s * 3), nr = new Int16Array(s * 3), u = new Int16Array(s * 2), x = new Uint8Array(s * 2), B = new Uint8Array(s * 4), W = new Uint8Array(s * 4);
  for (let v = 0; v < n; v++) { const t = yeni[v]; if (t < 0) continue; const l = Math.hypot(N[v * 3], N[v * 3 + 1], N[v * 3 + 2]) || 1; for (let k = 0; k < 3; k++) { p[t * 3 + k] = Math.round(V[v * 3 + k] * 10000); nr[t * 3 + k] = Math.round(N[v * 3 + k] / l * 1023) * 32; } for (let k = 0; k < 2; k++) { u[t * 2 + k] = Math.max(-32767, Math.min(32767, Math.round(U[v * 2 + k] * 8192))); x[t * 2 + k] = Math.round(X[v * 2 + k] * 255); } for (let k = 0; k < 4; k++) { B[t * 4 + k] = b[v * 4 + k]; W[t * 4 + k] = w[v * 4 + k]; } }
  kay.n = s; vN += s; blok.push(kay); O.p.push(p); O.nr.push(nr); O.u.push(u); O.x.push(x); O.b.push(B); O.w.push(W);
}
const kat = (L) => { const o = new L[0].constructor(L.reduce((a, b) => a + b.length, 0)); let q = 0; for (const a of L) { o.set(a, q); q += a.length; } return o; };
// Baş: üç düzeyi de kendi köşelerini kullanır
const bb = h.beden, bV = al(bb.V, Float32Array), bN = al(bb.N, Float32Array), bU = al(bb.U, Float32Array), bA = al(bb.A, Float32Array), bK = al(bb.K, Uint8Array), bF = al(bb.F, Uint32Array), nb = bV.length / 3, at7 = new Float32Array(nb * 7);
for (let v = 0; v < nb; v++) { for (let k = 0; k < 3; k++) at7[v * 7 + k] = bN[v * 3 + k] * 0.02; at7[v * 7 + 3] = bU[v * 2] * 0.3; at7[v * 7 + 4] = bU[v * 2 + 1] * 0.3; at7[v * 7 + 5] = bA[v] * 0.01; at7[v * 7 + 6] = bK[v]; }
const bL = [bF, sade(bF, bV, at7, nb, 0.003), sade(bF, bV, at7, nb, 0.008)], bl = []; { let q = 0; for (const I of bL) { bl.push([q, I.length]); q += I.length; } }
const baş = { p: Int16Array.from(bV, (v) => Math.round(v * 10000)), nr: Int16Array.from(bN, (v) => Math.round(v * 1023) * 32), u: Uint16Array.from(bU, (v) => Math.round(v * 65535)), x: Uint8Array.from({ length: nb * 2 }, (_, i) => (i % 2 ? bK[i >> 1] * 100 : Math.round(bA[i >> 1] * 255))), b: al(bb.b, Uint8Array), w: al(bb.w, Uint8Array), i: Uint16Array.from(kat(bL.map((I) => new Uint32Array(I)))) };

const T = { Int16Array: 'h', Uint16Array: 'H', Int8Array: 'b', Uint8Array: 'B' };
function dizi(a, n) {
  const N = a.length, B = a.BYTES_PER_ELEMENT; if (N % n) n = 1; const V = N / n;
  if (B === 1) { const o = new Uint8Array(N); for (let c = 0, q = 0; c < n; c++) for (let v = 0; v < V; v++) o[q++] = a[v * n + c]; return o; }
  const o = new Uint8Array(N * 2); for (let c = 0, q = 0; c < n; c++) for (let v = 0, w = 0; v < V; v++, q++) { const x = a[v * n + c], d = ((x - w) << 16) >> 16, z = ((d << 1) ^ (d >> 31)) & 65535; w = x; o[q] = z & 255; o[N + q] = z >> 8; } return o;
}
function kaplama(png0) {
  const dir = mkdtempSync(join(tmpdir(), 'pk-')), a = join(dir, 'a.ktx2'), e = join(dir, 'e.ktx2');
  execFileSync(ktx, ['create', '--format', 'R8G8B8_SRGB', '--assign-tf', 'srgb', '--assign-primaries', 'bt709', '--generate-mipmap', '--encode', 'basis-lz', '--clevel', '3', '--qlevel', '245', png0, a]); execFileSync(ktx, ['transcode', '--target', 'etc-rgb', a, e]);
  const b = readFileSync(e), w = b.readUInt32LE(20), hh = b.readUInt32LE(24), n = b.readUInt32LE(40), P = []; for (let i = 0; i < n; i++) { const o = Number(b.readBigUInt64LE(80 + i * 24)), l = Number(b.readBigUInt64LE(88 + i * 24)); P.push(b.subarray(o, o + l)); } rmSync(dir, { recursive: true });
  const raw = Buffer.concat(P), q = raw.length / 8, o = Buffer.alloc(raw.length); for (let i = 0; i < q; i++) { raw.copy(o, i * 4, i * 8, i * 8 + 4); raw.copy(o, q * 4 + i * 4, i * 8 + 4, i * 8 + 8); } return { t: [w, hh, n], o };
}
const L = []; let at = 0; const koy = (a, c) => { const d = dizi(a, c), r = [at, a.length, T[a.constructor.name], c]; L.push(d); at += d.length; return r; };
if (vN > 65535) throw new Error('köşe sayısı çok: ' + vN);
const SOY = { p: 3, nr: 3, u: 2, x: 2, b: 4, w: 4, i: 1 }, G = {}, K = {}; for (const a in SOY) { const d = kat(O[a]); G[a] = koy(a === 'i' ? Uint16Array.from(d) : d, SOY[a]); } for (const a in SOY) K[a] = koy(baş[a], SOY[a]);
const { t, o } = kaplama(join(kl, 'renk.png')), H = { k: h.k, kemik: h.kemik, bas: h.bas, ten: h.ten, blok, G, K, kl: bl, tex: [at, ...t] }; L.push(o); at += o.length; const ek = readFileSync(join(kl, 'ek.webp')); H.ek = [at, ek.length]; L.push(ek);
const j = Buffer.from(JSON.stringify(H)), u = Buffer.alloc(4); u.writeUInt32LE(j.length); const z = gzipSync(Buffer.concat([u, j, ...L]), { level: 9 }); writeFileSync(cik, z);
console.log(h.k, 'köşe', vN, 'üçgen', toplam.map(Math.round).join('/'), 'baş', bL.map((I) => I.length / 3).join('/'), (z.length / 1024 | 0) + ' KB');
