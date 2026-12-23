// gzip açıcı: tarayıcının kendi açıcısı varsa onu, eski tarayıcılarda buradaki küçük açıcıyı kullanır
export async function gunzip(z) {
  if (self.DecompressionStream) try { return new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); } catch { /* alttaki açıcı dener */ }
  return ac(new Uint8Array(z));
}
const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], OR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
function agac(L) { const c = new Uint16Array(16), s = new Uint16Array(L.length), o = new Uint16Array(16); for (const l of L) c[l]++; c[0] = 0; for (let i = 1; i < 16; i++) o[i] = o[i - 1] + c[i - 1]; L.forEach((l, i) => { if (l) s[o[l]++] = i; }); return { c, s }; }
export function ac(d) {
  let p = 10; const f = d[3]; if (f & 4) p += 2 + (d[p] | d[p + 1] << 8); for (const b of [8, 16]) if (f & b) while (d[p++]); if (f & 2) p += 2;
  const e = d.length, out = new Uint8Array(new DataView(d.buffer, d.byteOffset).getUint32(e - 4, true)); let q = 0, h = 0, n = 0;
  const al = (k) => { while (n < k) { h |= d[p++] << n; n += 8; } const v = h & (1 << k) - 1; h >>>= k; n -= k; return v; };
  const oku = ({ c, s }) => { let k = 0, b = 0, i = 0; for (let l = 1; l < 16; l++) { k |= al(1); const m = c[l]; if (k - m < b) return s[i + k - b]; i += m; b = b + m << 1; k <<= 1; } throw new Error('bozuk paket'); };
  for (let son = 0; !son;) {
    son = al(1); const t = al(2); if (t === 0) { h = n = 0; const l = d[p] | d[p + 1] << 8; p += 4; out.set(d.subarray(p, p + l), q); p += l; q += l; continue; } let A, B;
    if (t === 1) { const L = new Uint8Array(288).fill(8); L.fill(9, 144, 256); L.fill(7, 256, 280); A = agac(L); B = agac(new Uint8Array(30).fill(5)); }
    else { const a = al(5) + 257, b = al(5) + 1, c = al(4) + 4, C = new Uint8Array(19), L = new Uint8Array(a + b); for (let i = 0; i < c; i++) C[OR[i]] = al(3); const X = agac(C); for (let i = 0; i < a + b;) { const s = oku(X); if (s < 16) L[i++] = s; else { const v = s === 16 ? L[i - 1] : 0, r = s === 16 ? 3 + al(2) : s === 17 ? 3 + al(3) : 11 + al(7); L.fill(v, i, i + r); i += r; } } A = agac(L.subarray(0, a)); B = agac(L.subarray(a)); }
    for (;;) { const s = oku(A); if (s < 256) out[q++] = s; else if (s === 256) break; else { const l = LB[s - 257] + al(LX[s - 257]), x = oku(B), g = DB[x] + al(DX[x]); for (let i = 0; i < l; i++, q++) out[q] = out[q - g]; } }
  }
  return out;
}
