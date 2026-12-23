// Modelleri tek dosyada paketler: köşe verisi yeniden sıralanır (ekran kartı daha az köşe hesaplar), kaplama ETC biçimine çevrilir
// (kartta sekizde bir yer tutar), hepsi gzip ile sıkıştırılır. Okuyan taraf js/model.js.
// Kullanım: node paket.mjs <kaynak klasörü (.bin ve .webp)> <çıktı klasörü> <ktx programı> [model...]
import { readFileSync, writeFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { MeshoptEncoder } from 'meshoptimizer';
const [kay, cik, ktx, ...sec] = process.argv.slice(2), T = { h: Int16Array, H: Uint16Array, b: Int8Array, B: Uint8Array, f: Float32Array };
await MeshoptEncoder.ready;
const SOY = { p: 3, nr: 3, u: 2, b: 4, w: 4, m: 2, z: 1 }; // köşe başına değer sayısı
const KAHRAMAN = new Set('savasci genc bozkir kale usta kristal run kor izci bozkirok keskin'.split(' '));

// Fark alınıp yüksek ve düşük baytlar ayrılınca benzer değerler yan yana gelir ve çok daha iyi sıkışır
function dizi(a, n) {
  const N = a.length, B = a.BYTES_PER_ELEMENT; if (N % n) n = 1; const V = N / n;
  if (B === 1) { const o = new Uint8Array(N); for (let c = 0, q = 0; c < n; c++) for (let v = 0; v < V; v++) o[q++] = a[v * n + c]; return o; }
  const o = new Uint8Array(N * 2); for (let c = 0, q = 0; c < n; c++) for (let v = 0, w = 0; v < V; v++, q++) { const x = a[v * n + c], d = ((x - w) << 16) >> 16, z = ((d << 1) ^ (d >> 31)) & 65535; w = x; o[q] = z & 255; o[N + q] = z >> 8; } return o;
}
function kaplama(k, dir) {
  const png = join(dir, k + '.png'), a = join(dir, k + '.a.ktx2'), e = join(dir, k + '.e.ktx2'), buyuk = KAHRAMAN.has(k);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', join(kay, k + '.webp'), '-pix_fmt', 'rgb24', png]);
  execFileSync(ktx, ['create', '--format', 'R8G8B8_SRGB', '--assign-tf', 'srgb', '--assign-primaries', 'bt709', '--generate-mipmap', '--encode', 'basis-lz', '--clevel', '3', '--qlevel', buyuk ? '240' : '215', png, a]);
  execFileSync(ktx, ['transcode', '--target', 'etc-rgb', a, e]);
  const b = readFileSync(e), w = b.readUInt32LE(20), h = b.readUInt32LE(24), n = b.readUInt32LE(40), P = []; for (let i = 0; i < n; i++) { const o = Number(b.readBigUInt64LE(80 + i * 24)), l = Number(b.readBigUInt64LE(88 + i * 24)); P.push(b.subarray(o, o + l)); }
  const raw = Buffer.concat(P), q = raw.length / 8, o = Buffer.alloc(raw.length); for (let i = 0; i < q; i++) { raw.copy(o, i * 4, i * 8, i * 8 + 4); raw.copy(o, q * 4 + i * 4, i * 8 + 4, i * 8 + 8); } return { t: [w, h, n], o };
}
const dir = mkdtempSync(join(tmpdir(), 'paket-')); let once = 0, sonra = 0;
for (const k of sec.length ? sec : readdirSync(kay).filter((f) => f.endsWith('.bin')).map((f) => f.slice(0, -4))) {
  const bin = readFileSync(join(kay, k + '.bin')), buf = bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length), n = new DataView(buf).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n)));
  const al = ([o, c, t]) => new T[t](buf, 4 + n + o, c), A = {}; for (const a of [...Object.keys(SOY), 'i']) if (h[a]) A[a] = al(h[a]);
  // Üçgen sırası her ayrıntı düzeyinde kart önbelleğine göre, köşe sırası ilk kullanılışa göre
  const V = A.p.length / 3, I = new Uint32Array(A.i); { let a = 0; for (const c of h.lod) { const parca = I.slice(a, a + c), [remap, uniq] = MeshoptEncoder.reorderMesh(parca, true, false), geri = new Uint32Array(uniq); for (let v = 0; v < remap.length; v++) if (remap[v] !== 0xffffffff) geri[remap[v]] = v; for (let q = 0; q < c; q++) I[a + q] = geri[parca[q]]; a += c; } }
  const yeni = new Int32Array(V).fill(-1); let s = 0; for (const v of I) if (yeni[v] < 0) yeni[v] = s++; const S = s; // hiç kullanılmayan köşe atılır
  for (const a in SOY) if (A[a]) { const c = SOY[a], o = new A[a].constructor(S * c); for (let v = 0; v < V; v++) if (yeni[v] >= 0) for (let j = 0; j < c; j++) o[yeni[v] * c + j] = A[a][v * c + j]; A[a] = o; } A.i = Uint16Array.from(I, (v) => yeni[v]);
  const L = []; let at = 0; const koy = (a, c, t) => { const d = dizi(a, c), r = [at, a.length, t, c]; L.push(d); at += d.length; return r; };
  for (const a of [...Object.keys(SOY), 'i']) if (A[a]) h[a] = koy(A[a], SOY[a] || 1, h[a][2]); for (const f in h.F || {}) h.F[f].r = koy(al(h.F[f].r), 1, h.F[f].r[2]);
  const { t, o } = kaplama(k, dir); h.tex = [at, ...t]; L.push(o); const j = Buffer.from(JSON.stringify(h)), u = Buffer.alloc(4); u.writeUInt32LE(j.length);
  const z = gzipSync(Buffer.concat([u, j, ...L]), { level: 9 }); writeFileSync(join(cik, k + '.m'), z); once += bin.length + readFileSync(join(kay, k + '.webp')).length; sonra += z.length; console.log(k, V, S, t.join('x'), (z.length / 1024 | 0) + ' KB');
}
rmSync(dir, { recursive: true }); console.log('toplam', (once / 1e6).toFixed(1), 'MB yerine', (sonra / 1e6).toFixed(1), 'MB');
