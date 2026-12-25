// Yüzün gömülü gölgesini kasksız olarak yeniden hesaplar. İlk paketlemede gölge kask takılıyken pişirilmişti;
// burunluk ve yanaklıkların gölgesi kask çıkınca yüzde kahverengi leke gibi kalıyordu.
// Kullanım: node yuzgolge.mjs [sac] [sil=<y>] <dosya.k>...
//   sac    : saç parçalarının gölgesini de yeniler (kask altında kapkara kalmışlardı)
//   sil=y  : tümü y yüksekliğinin altında kalan saç parçalarını görünmez yapar (boyunda asılı kalan kırıntılar)
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
const ISIN = 96, UZAK = 0.09, arg = process.argv.slice(2), sac = arg.includes('sac'), sil = +(arg.find((a) => a.startsWith('sil='))?.slice(4) || 0);
for (const yol of arg.filter((a) => a.endsWith('.k'))) {
  const b = gunzipSync(readFileSync(yol)), jn = b.readUInt32LE(0), h = JSON.parse(b.toString('utf8', 4, 4 + jn)), t0 = 4 + jn;
  const oku = ([at, n, tur, c]) => { const V = n / c, k = tur === 'h' || tur === 'H', o = new Float64Array(n); for (let i = 0, q = 0; i < c; i++) for (let v = 0, w = 0; v < V; v++, q++) { if (!k) { o[v * c + i] = b[t0 + at + q]; continue; } const z = b[t0 + at + q] | (b[t0 + at + n + q] << 8), d = (z >>> 1) ^ -(z & 1); w = tur === 'h' ? ((w + d) << 16) >> 16 : (w + d) & 65535; o[v * c + i] = w; } return o; };
  const p = oku(h.K.p).map((v) => v / 10000), nr = oku(h.K.nr), x = oku(h.K.x), I = oku(h.K.i).slice(...((a) => [a[0], a[0] + a[1]])(h.kl[0])), n = p.length / 3, ten = (v) => x[v * 2 + 1] < 50, tel = (v) => x[v * 2 + 1] >= 150;
  // Üçgenler: yalnız ten (saç ve kirpik gölge düşürmez)
  const U = []; for (let i = 0; i < I.length; i += 3) { const [a, c, d] = [I[i], I[i + 1], I[i + 2]]; if (ten(a) && ten(c) && ten(d)) U.push([a, c, d]); }
  const T = new Float64Array(U.length * 13); U.forEach(([a, c, d], j) => { const q = j * 13; let m = [0, 0, 0]; for (let k = 0; k < 3; k++) { T[q + k] = p[a * 3 + k]; T[q + 3 + k] = p[c * 3 + k] - p[a * 3 + k]; T[q + 6 + k] = p[d * 3 + k] - p[a * 3 + k]; m[k] = (p[a * 3 + k] + p[c * 3 + k] + p[d * 3 + k]) / 3; } T[q + 9] = m[0]; T[q + 10] = m[1]; T[q + 11] = m[2]; T[q + 12] = Math.max(...[a, c, d].map((v) => Math.hypot(p[v * 3] - m[0], p[v * 3 + 1] - m[1], p[v * 3 + 2] - m[2]))); });
  let y0 = 9, y1 = -9; for (let v = 0; v < n; v++) if (ten(v)) { y0 = Math.min(y0, p[v * 3 + 1]); y1 = Math.max(y1, p[v * 3 + 1]); }
  const V = b.subarray(t0 + h.K.x[0]), eski = x.slice(), ort = [0, 0]; let say = 0;
  for (let v = 0; v < n; v++) {
    if (!ten(v) && !(sac && tel(v))) continue; const o = [p[v * 3], p[v * 3 + 1], p[v * 3 + 2]], N = [nr[v * 3], nr[v * 3 + 1], nr[v * 3 + 2]], l = Math.hypot(...N) || 1; for (let k = 0; k < 3; k++) { N[k] /= l; o[k] += N[k] * 0.0015; }
    const y = [T.length, 0, 0]; let X = Math.abs(N[1]) < 0.9 ? [N[2], 0, -N[0]] : [0, -N[2], N[1]]; const xl = Math.hypot(...X); X = X.map((q) => q / xl); y[0] = N[1] * X[2] - N[2] * X[1]; y[1] = N[2] * X[0] - N[0] * X[2]; y[2] = N[0] * X[1] - N[1] * X[0];
    const yk = []; for (let q = 0; q < T.length; q += 13) if (Math.hypot(T[q + 9] - o[0], T[q + 10] - o[1], T[q + 11] - o[2]) < UZAK + T[q + 12]) yk.push(q);
    let t = 0; for (let r = 0; r < ISIN; r++) {
      const e = (r + 0.5) / ISIN, f = r * 2.39996, cz = Math.sqrt(1 - e), sn = Math.sqrt(e), c = Math.cos(f) * sn, s = Math.sin(f) * sn, dx = N[0] * cz + X[0] * c + y[0] * s, dy = N[1] * cz + X[1] * c + y[1] * s, dz = N[2] * cz + X[2] * c + y[2] * s; let en = UZAK;
      for (const q of yk) { const ax = T[q + 3], ay = T[q + 4], az = T[q + 5], bx = T[q + 6], by = T[q + 7], bz = T[q + 8], hx = dy * bz - dz * by, hy = dz * bx - dx * bz, hz = dx * by - dy * bx, D = ax * hx + ay * hy + az * hz; if (Math.abs(D) < 1e-12) continue; const iD = 1 / D, sx = o[0] - T[q], sy = o[1] - T[q + 1], sz = o[2] - T[q + 2], u = (sx * hx + sy * hy + sz * hz) * iD; if (u < 0 || u > 1) continue; const qx = sy * az - sz * ay, qy = sz * ax - sx * az, qz = sx * ay - sy * ax, w = (dx * qx + dy * qy + dz * qz) * iD; if (w < 0 || u + w > 1) continue; const m = (bx * qx + by * qy + bz * qz) * iD; if (m > 1e-4 && m < en) en = m; }
      if (en < UZAK) t += 1 - (en / UZAK) * 0.75;
    }
    // Boynun altında yakanın gölgesi durur, yüze doğru yeni değere geçilir
    const g = Math.min(1, Math.max(0, ((p[v * 3 + 1] - y0) / (y1 - y0) - 0.12) / 0.12)), yeni = (1 - t / ISIN) * 255; V[v] = Math.round(eski[v * 2] * (1 - g) + yeni * g); ort[0] += eski[v * 2]; ort[1] += V[v]; say++;
  }
  if (sil) {
    const J = oku(h.K.i), [at, m] = h.K.i, alt = (v) => tel(v) && p[v * 3 + 1] < sil; let k = 0; for (let i = 0; i < m; i += 3) if (alt(J[i]) && alt(J[i + 1]) && alt(J[i + 2])) { J[i + 1] = J[i + 2] = J[i]; k++; }
    for (let i = 0, w = 0; i < m; i++) { const d = ((J[i] - w) << 16) >> 16, z = ((d << 1) ^ (d >> 31)) & 65535; w = J[i]; b[t0 + at + i] = z & 255; b[t0 + at + m + i] = z >> 8; } console.log(yol, 'silinen kırıntı üçgeni', k);
  }
  writeFileSync(yol, gzipSync(b, { level: 9 })); console.log(yol, 'köşe', say, 'üçgen', U.length, 'ortalama aydınlık', (ort[0] / say | 0) + ' > ' + (ort[1] / say | 0));
}
