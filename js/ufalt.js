// Orta ayrıntı: ekranda bir noktadan küçük kalan üçgenler kartı boş yere yorar (her biri dört noktalık iş çıkarır). Klasik kamera uzaklığında
// yarım noktayı geçmeyen farkla sadeleşmiş üçgen listesi kullanılır; köşeler, kaplama ve kemikler aynıdır, yalnız liste kısalır.
// Hesap ayrı çekirdekte yapılır (bu dosya hem oyunun hem o çekirdeğin dosyasıdır), bitene kadar tam ayrıntı çizilir.
const { min, max, sqrt, abs } = Math; let BE = null; if (typeof document !== 'undefined') import('./bellek.js').then((m) => { BE = m; }); // ayrı çekirdek oyunun geri kalanını yüklemez

// ---------- Sadeleştirme: karesel hata ölçüsüyle kenar daraltma ----------
// P konum, N yön (3 ya da 4 aralıklı), B baskın kemik (isteğe bağlı), I üçgenler, tol: metre cinsinden en büyük sapma
export function sade(P, N, ns, B, I, tol) {
  const nv = P.length / 3, H = new Map(), W = new Int32Array(nv).fill(-1), ilk = []; // aynı yerdeki köşeler tek düğüm sayılır
  for (const v of I) if (W[v] < 0) { const k = `${Math.round(P[v * 3] * 2e4)},${Math.round(P[v * 3 + 1] * 2e4)},${Math.round(P[v * 3 + 2] * 2e4)}`; let g = H.get(k); if (g === undefined) { H.set(k, (g = ilk.length)); ilk.push([]); } W[v] = g; ilk[g].push(v); }
  const ng = ilk.length, X = new Float64Array(ng * 3), Q = new Float64Array(ng * 11); for (let g = 0; g < ng; g++) for (let k = 0; k < 3; k++) X[g * 3 + k] = P[ilk[g][0] * 3 + k]; let T = Uint32Array.from(I);
  const duz = (g, a, b, c, d, w) => { const o = g * 11; Q[o] += w * a * a; Q[o + 1] += w * a * b; Q[o + 2] += w * a * c; Q[o + 3] += w * a * d; Q[o + 4] += w * b * b; Q[o + 5] += w * b * c; Q[o + 6] += w * b * d; Q[o + 7] += w * c * c; Q[o + 8] += w * c * d; Q[o + 9] += w * d * d; Q[o + 10] += w; };
  const hata = (g, h) => { const o = g * 11, x = X[h * 3], y = X[h * 3 + 1], z = X[h * 3 + 2]; return (Q[o] * x * x + 2 * Q[o + 1] * x * y + 2 * Q[o + 2] * x * z + 2 * Q[o + 3] * x + Q[o + 4] * y * y + 2 * Q[o + 5] * y * z + 2 * Q[o + 6] * y + Q[o + 7] * z * z + 2 * Q[o + 8] * z + Q[o + 9]) / (Q[o + 10] || 1); };
  const yon = (a, b, c, r) => { const ux = X[b * 3] - X[a * 3], uy = X[b * 3 + 1] - X[a * 3 + 1], uz = X[b * 3 + 2] - X[a * 3 + 2], vx = X[c * 3] - X[a * 3], vy = X[c * 3 + 1] - X[a * 3 + 1], vz = X[c * 3 + 2] - X[a * 3 + 2]; r[0] = uy * vz - uz * vy; r[1] = uz * vx - ux * vz; r[2] = ux * vy - uy * vx; return sqrt(r[0] * r[0] + r[1] * r[1] + r[2] * r[2]); }, r = [0, 0, 0], r2 = [0, 0, 0];
  { const E = new Map(); for (let t = 0; t < T.length; t += 3) { const a = W[T[t]], b = W[T[t + 1]], c = W[T[t + 2]], l = yon(a, b, c, r); if (l < 1e-12) continue; const x = r[0] / l, y = r[1] / l, z = r[2] / l, d = -(x * X[a * 3] + y * X[a * 3 + 1] + z * X[a * 3 + 2]); for (const g of [a, b, c]) duz(g, x, y, z, d, l); for (const [p, q] of [[a, b], [b, c], [c, a]]) { const k = min(p, q) * ng + max(p, q), e = E.get(k); if (e) e[0]++; else E.set(k, [1, p, q, x, y, z]); } }
    // Açık kenar: kıyı çizgisi kaymasın diye kenara dik bir düzlem de korunur
    for (const [n, p, q, x, y, z] of E.values()) if (n === 1) { const ex = X[q * 3] - X[p * 3], ey = X[q * 3 + 1] - X[p * 3 + 1], ez = X[q * 3 + 2] - X[p * 3 + 2], L = sqrt(ex * ex + ey * ey + ez * ez) || 1, a = (ey * z - ez * y) / L, b = (ez * x - ex * z) / L, c = (ex * y - ey * x) / L, d = -(a * X[p * 3] + b * X[p * 3 + 1] + c * X[p * 3 + 2]); duz(p, a, b, c, d, L * L * 4); duz(q, a, b, c, d, L * L * 4); } }
  const F = new Int32Array(ng + 1), hedef = new Int32Array(ng), kilit = new Uint8Array(ng), E = new Float64Array(ng), es = new Int32Array(nv), son = new Int32Array(nv), kem = (g) => B[ilk[g][0]];
  for (let tur = 0; tur < 16; tur++) {
    const n = T.length / 3; F.fill(0); for (const v of T) F[W[v] + 1]++; for (let g = 0; g < ng; g++) F[g + 1] += F[g]; const U = new Int32Array(T.length), at = F.slice(); for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) U[at[W[T[t * 3 + k]]]++] = t;
    const A = [], K = []; for (let t = 0; t < T.length; t += 3) for (let k = 0; k < 3; k++) { const a = W[T[t + k]], b = W[T[t + (k + 1) % 3]]; if (B && kem(a) !== kem(b)) continue; const e1 = sqrt(max(0, hata(a, b))) + E[a], e2 = sqrt(max(0, hata(b, a))) + E[b], y = e1 <= e2, e = y ? e1 : e2; if (e < tol) { K.push(e + 1e-9 * ((X[a * 3] - X[b * 3]) ** 2 + (X[a * 3 + 1] - X[b * 3 + 1]) ** 2)); A.push(y ? a : b, y ? b : a); } }
    if (!K.length) break; const S = Uint32Array.from(K, (_, i) => i).sort((p, q) => K[p] - K[q]); kilit.fill(0); for (let g = 0; g < ng; g++) hedef[g] = g; let say = 0;
    for (const s of S) {
      const a = A[s * 2], b = A[s * 2 + 1]; if (kilit[a] || kilit[b]) continue; let ok = true;
      // Köşenin her kopyası (kaplama ya da ışık dikişi) hedefte kendi parçasından bir kopyaya bağlanabilmeli; yoksa dikiş yırtılır, daraltma yapılmaz
      for (const v of ilk[a]) es[v] = -1; for (let i = F[a]; i < F[a + 1]; i++) { const t = U[i] * 3; let va = -1, vb = -1; for (let k = 0; k < 3; k++) { const v = T[t + k]; if (W[v] === a) va = v; else if (W[v] === b) vb = v; } if (vb >= 0) { if (es[va] >= 0 && es[va] !== vb) ok = false; es[va] = vb; } else if (es[va] === -1) es[va] = -2; }
      for (const v of ilk[a]) if (es[v] === -2) ok = false; if (!ok) continue;
      for (let i = F[a]; i < F[a + 1] && ok; i++) { const t = U[i] * 3, p = W[T[t]], q = W[T[t + 1]], c = W[T[t + 2]]; if (p === b || q === b || c === b) continue; const l = yon(p, q, c, r), l2 = yon(p === a ? b : p, q === a ? b : q, c === a ? b : c, r2); if (l2 < 1e-10 || r[0] * r2[0] + r[1] * r2[1] + r[2] * r2[2] < 0.55 * l * l2) ok = false; }
      if (!ok) continue; hedef[a] = b; for (const v of ilk[a]) son[v] = es[v]; E[b] = max(E[b], sqrt(max(0, hata(a, b))) + E[a]); say++; kilit[a] = kilit[b] = 1; for (let i = F[a]; i < F[a + 1]; i++) { const t = U[i] * 3; kilit[W[T[t]]] = kilit[W[T[t + 1]]] = kilit[W[T[t + 2]]] = 1; } for (let k = 0; k < 11; k++) Q[b * 11 + k] += Q[a * 11 + k];
    }
    if (say < 8) break;
    const Y = []; for (let t = 0; t < T.length; t += 3) { const x = W[T[t]], y = W[T[t + 1]], z = W[T[t + 2]], a = hedef[x], b = hedef[y], c = hedef[z]; if (a === b || b === c || a === c) continue; Y.push(a === x ? T[t] : son[T[t]], b === y ? T[t + 1] : son[T[t + 1]], c === z ? T[t + 2] : son[T[t + 2]]); } T = Uint32Array.from(Y);
  }
  return T;
}

// ---------- Ayrı çekirdek ----------
if (typeof document === 'undefined') onmessage = ({ data: [id, P, N, ns, B, I, tol] }) => { let s = null; try { s = sade(P, N, ns, B, I, tol); } catch { /* tam ayrıntı kalır */ } postMessage([id, s], s ? [s.buffer] : []); };

// ---------- Oyun yanı ----------
export const say = { n: 0, once: 0, sonra: 0 }; let ac = false, is = null, no = 0, tm = 0, mesgul = false; const bekler = new Map(), sira = [];
export const orta = () => ac, bosta = () => !mesgul && !sira.length, kipi = (v) => { ac = v; };
function isci() { if (is === null) try { is = new Worker(new URL('./ufalt.js', import.meta.url), { type: 'module' }); is.onmessage = ({ data: [id, s] }) => { const f = bekler.get(id); bekler.delete(id); f?.(s).finally(surdur); clearTimeout(tm); tm = setTimeout(() => { if (!mesgul && !sira.length) { is?.terminate(); is = null; } }, 20000); }; is.onerror = () => { is = false; mesgul = false; bekler.clear(); sira.length = 0; }; } catch { is = false; } return is; }
async function surdur() {
  if (mesgul || !sira.length || !BE || !isci()) return; mesgul = true; const [g, a, n, tol, bit] = sira.shift(), ix = g.index, D = await veri(g, a, n).catch(() => null); if (!D || !is) { mesgul = false; return surdur(); }
  const id = ++no; bekler.set(id, async (s) => { mesgul = false; if (!s || g.index !== ix || s.length > n * 0.85) return; const I = await BE.kopya(ix); if (g.index !== ix || !I?.length) return; const d = new I.constructor(I.length + s.length); d.set(I); d.set(s, I.length); g.setIndex(new ix.constructor(d, 1)); say.n++; say.once += n / 3; say.sonra += s.length / 3; bit(I.length, s.length); }); is.postMessage([id, ...D, tol], D.filter((v) => v?.buffer).map((v) => v.buffer));
}
async function veri(g, a, n) {
  const A = g.attributes, [P, N, S, w, I] = await Promise.all([A.position, A.normal, A.skinIndex, A.skinWeight, g.index].map((q) => BE.kopya(q))); if (!P?.length || !N?.length || !I?.length) return null; let B = null;
  if (S?.length) { const m = P.length / 3, s = A.skinIndex.itemSize, wi = A.skinWeight.itemSize; B = new Uint8Array(m); for (let i = 0; i < m; i++) { let e = 0; for (let k = 1; k < min(s, wi); k++) if (w[i * wi + k] > w[i * wi + e]) e = k; B[i] = S[i * s + e]; } }
  return [Float32Array.from(P), Float32Array.from(N), A.normal.itemSize, B, Uint32Array.from(I.subarray(a, a + n))];
}
/** g: ağ, a ve n: sadeleşecek dizin aralığı, tol: izin verilen sapma (metre), bit(başlangıç, adet): yeni liste dizinin sonuna eklenince */
export function iste(g, a, n, tol, bit) { if (n < 3000 || is === false) return; sira.push([g, a, n, tol, bit]); surdur(); }
// Tek listeli ağ (ev, çit, tezgâh): çizilirken uygun liste seçilir
export function duz(m, tol) { const g = m.geometry, n = g.index?.count; if (!n) return; let o = null, ist = false; m.onBeforeRender = () => { if (!ist && ac) { ist = true; iste(g, 0, n, tol, (a, k) => { o = [a, k]; }); } if (o && ac) g.setDrawRange(o[0], o[1]); else g.setDrawRange(0, n); }; m.onBeforeShadow = () => { if (o) g.setDrawRange(o[0], o[1]); else g.setDrawRange(0, n); }; }
