// Yaratık, köylü ve küçük hayvan paketleyicisi: üç ayrıntı düzeyi, küçültülmüş sayılar, hareketler ve ekran kartı biçiminde kaplama tek dosyada.
// Kullanım: node paketle3.mjs <ham klasörü> <çıktı .k> [resim boyu]
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs'; import { execFileSync } from 'node:child_process'; import { gzipSync } from 'node:zlib'; import { join } from 'node:path'; import { tmpdir } from 'node:os';
import { MeshoptSimplifier as S, MeshoptEncoder as E } from '/tmp/paket/node_modules/meshoptimizer/index.js';
const [kl, cik] = process.argv.slice(2), ktx = '/tmp/ktx/k/bin/ktx'; await S.ready; await E.ready;
const h = JSON.parse(readFileSync(join(kl, 'h.json'))), vb = readFileSync(join(kl, 'v.bin')), ab = vb.buffer.slice(vb.byteOffset, vb.byteOffset + vb.length), al = ([o, n], T) => new T(ab, o, n), G = h.ag;
const p = al(G.p, Float32Array), nr = al(G.n, Float32Array), u = al(G.u, Float32Array), x = al(G.x, Uint8Array), b = al(G.b, Uint8Array), w = al(G.w, Uint8Array), f = al(G.f, Uint32Array), kn = al(G.kn, Uint8Array), n = p.length / 3;
let boy = 0; for (const v of p) boy = Math.max(boy, Math.abs(v)); const ol = boy > 3 ? 32000 / boy : 10000, pr = boy;
const A = new Float32Array(n * 7); for (let v = 0; v < n; v++) { for (let k = 0; k < 3; k++) A[v * 7 + k] = nr[v * 3 + k]; A[v * 7 + 3] = u[v * 2]; A[v * 7 + 4] = u[v * 2 + 1]; A[v * 7 + 5] = x[v * 4] / 255; A[v * 7 + 6] = x[v * 4 + 2] / 255; }
const ayir = (t) => { const o = []; for (let i = 0; i < f.length; i += 3) if (t(kn[f[i]])) o.push(f[i], f[i + 1], f[i + 2]); return new Uint32Array(o); };
const govde = ayir((k) => k === 0), kil = ayir((k) => k === 1), kil2 = ayir((k) => k === 2); // kil: yalnız yakında, kil2: uzakta da (boynuz tutamı gibi)
const sd = (I, h, e, o) => S.simplifyWithAttributes(I, p, 3, A, 7, [0.25, 0.25, 0.25, 1.2, 1.2, 0.15, 0.6], null, h * 3, e, o)[0];
const sade = (I, hedef, hata) => { if (I.length / 3 <= hedef) return I; let q = sd(I, hedef, hata, ['Prune']); if (q.length < hedef * 2) q = sd(I, hedef, hata, []); if (q.length > hedef * 4.5) q = S.simplifySloppy(I, p, 3, null, hedef * 3, 1)[0]; return q; };
const uzak = () => { const n = h.lod[2] * 3; let q = S.simplify(govde, p, 3, n, 1, ['Prune'])[0]; if (q.length < n * 0.6) q = S.simplify(govde, p, 3, n, 0.2)[0]; if (q.length > n * 1.7 || q.length < n * 0.4) q = S.simplifySloppy(govde, p, 3, null, n, 1)[0]; return q; };
const kt = (kil.length + kil2.length) / 3, L = [Uint32Array.from([...sade(govde, Math.max(1500, h.lod[0] - kt), 1), ...kil, ...kil2]), Uint32Array.from([...sade(govde, h.lod[1] - kil2.length / 3, 1), ...kil2]), Uint32Array.from([...uzak()])];
const M = new Int32Array(n).fill(-1), sir = []; const opt = L.map((I) => { const J = new Uint32Array(I); E.reorderMesh(J, true, false); return I; });
for (const I of opt) for (const v of I) if (M[v] < 0) { M[v] = sir.length; sir.push(v); } const m = sir.length; if (m > 65535) throw new Error('köşe çok ' + m);
const sec = (a, k, C, q = 1, o = k) => { const r = new C(m * o); sir.forEach((v, j) => { for (let c = 0; c < k; c++) r[j * o + c] = Math.round(a[v * k + c] * q); }); return r; };
const T = { Int16Array: 'h', Uint16Array: 'H', Int8Array: 'b', Uint8Array: 'B' };
function dizi(a, c0) { const N = a.length, B = a.BYTES_PER_ELEMENT; let c = c0; if (N % c) c = 1; const V = N / c; if (B === 1) { const o = new Uint8Array(N), s = new Uint8Array(a.buffer, a.byteOffset, N); for (let k = 0, q = 0; k < c; k++) for (let v = 0; v < V; v++) o[q++] = s[v * c + k]; return o; }
  const o = new Uint8Array(N * 2); for (let k = 0, q = 0; k < c; k++) for (let v = 0, e = 0; v < V; v++, q++) { const y = a[v * c + k], d = ((y - e) << 16) >> 16, z = ((d << 1) ^ (d >> 31)) & 65535; e = y; o[q] = z & 255; o[N + q] = z >> 8; } return o; }
function kaplama(png) {
  const dir = mkdtempSync(join(tmpdir(), 'pk-')), a = join(dir, 'a.ktx2'), e = join(dir, 'e.ktx2'); execFileSync(ktx, ['create', '--format', 'R8G8B8_SRGB', '--assign-tf', 'srgb', '--assign-primaries', 'bt709', '--generate-mipmap', '--encode', 'basis-lz', '--clevel', '2', '--qlevel', '235', png, a]); execFileSync(ktx, ['transcode', '--target', 'etc-rgb', a, e]);
  const d = readFileSync(e), W = d.readUInt32LE(20), H = d.readUInt32LE(24), k = d.readUInt32LE(40), P = []; for (let i = 0; i < k; i++) { const o = Number(d.readBigUInt64LE(80 + i * 24)), l = Number(d.readBigUInt64LE(88 + i * 24)); P.push(d.subarray(o, o + l)); } rmSync(dir, { recursive: true });
  const raw = Buffer.concat(P), q = raw.length / 8, o = Buffer.alloc(raw.length); for (let i = 0; i < q; i++) { raw.copy(o, i * 4, i * 8, i * 8 + 4); raw.copy(o, q * 4 + i * 4, i * 8 + 4, i * 8 + 8); } return { t: [W, H, k], o }; }
const D = []; let at = 0; const koy = (a, c) => { const d = dizi(a, c), r = [at, a.length, T[a.constructor.name], c]; D.push(d); at += d.length; return r; };
let tas = 0; for (let v = 0; v < n * 2; v++) tas = Math.max(tas, u[v], -u[v]); const uq = Math.min(16000, 32000 / tas); // kaplama dışına taşan (yinelenen) eşlemeler de sığar
const H = { ...h, ag: undefined, ol, uq, lod: L.map((I) => I.length), p: koy(sec(p, 3, Int16Array, ol), 3), nr: koy(sec(nr, 3, Int8Array, 127, 4), 4), u: koy(sec(u, 2, Int16Array, uq), 2), x: koy(sec(x, 4, Uint8Array), 4), b: koy(sec(b, 4, Uint8Array), 4), w: koy(sec(w, 4, Uint8Array), 4), i: koy(Uint16Array.from(L.flatMap((I) => Array.from(I, (v) => M[v]))), 1), klip: {} };
for (const a in h.klip) { const c = h.klip[a], q = al(c.q, Int16Array), r = al(c.r, Float32Array), k = r.length / c.n; H.klip[a] = { sn: c.sn, v: c.v, n: c.n, q: koy(q, q.length / c.n), r: koy(Int16Array.from(r, (v) => Math.round(v * ol)), k) }; }
const { t, o } = kaplama(join(kl, 'renk.png')); H.tex = [at, ...t]; D.push(o); at += o.length;
const j = Buffer.from(JSON.stringify(H)), s4 = Buffer.alloc(4); s4.writeUInt32LE(j.length); const z = gzipSync(Buffer.concat([s4, j, ...D]), { level: 9 }); writeFileSync(cik, z);
console.log(h.k.padEnd(10), 'köşe', m, 'üçgen', L.map((I) => I.length / 3).join('/'), 'resim', t.join('x'), (z.length / 1024 | 0) + ' KB');
