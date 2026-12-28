// Dünya hesapları tek başına: yükseklik, çarpışma, yol bulma. Süre ve sonuç özeti basılır; özet iki sürümde aynı olmalıdır.
import { ac, orta, kisa } from './ortak.mjs';
const { b, p } = await ac({ kayit: { say: 1, sessiz: 1, yer: process.env.KITA ? 1 : 0 } });
const r = await p.evaluate(async () => {
  const w = await import('./js/world.js'), O = __O.now, F = new Float64Array(1), U = new Uint32Array(F.buffer), o = {}; let oz = 0; const kat = (v) => { F[0] = v; oz = (Math.imul(oz ^ U[0], 16777619) ^ U[1]) | 0; }; __O.sabit = 0; __O.tohum = 5; const R = Math.random;
  const N = 60000, X = new Float64Array(N), Z = new Float64Array(N); for (let i = 0; i < N; i++) { X[i] = (R() - 0.5) * 420; Z[i] = (R() - 0.5) * 420; }
  const s = (ad, f, tur = 5) => { const L = []; let h; for (let t = 0; t < tur; t++) { oz = 0; const a = O(); f(); L.push(O() - a); h = oz; } o[ad] = [L.sort((a, b) => a - b)[tur >> 1] / N * 1e6, h >>> 0]; };
  s('H', () => { for (let i = 0; i < N; i++) kat(w.H(X[i], Z[i])); }); s('sdf', () => { for (let i = 0; i < N; i++) kat(w.sdf(X[i], Z[i])); }); s('blocked', () => { for (let i = 0; i < N; i++) kat(w.blocked(X[i], Z[i], 0.5) ? 1 : 0); });
  s('collide', () => { const q = { x: 0, z: 0 }; for (let i = 0; i < N; i++) { q.x = X[i]; q.z = Z[i]; w.collide(q, 0.4); kat(q.x); kat(q.z); } });
  s('zoneAt', () => { for (let i = 0; i < N; i++) kat(w.zoneAt(X[i], Z[i]).x); });
  // Yol: oyuncu hedefe doğru yürür, yön saniyede yedi kez sorulur
  const ilk = [], son = []; oz = 0; const HD = [[60, 60], [-116, -70], [2, 14], [100, -40], [-60, 90], [30, -120]]; const P = { x: 2, z: 14 };
  for (const mu of [true, false]) { w.G.sealed = mu; for (const [tx, tz] of HD) for (let i = 0; i < 160; i++) { const a = O(), q = w.route(tx, tz, P.x, P.z), d = O() - a; (i ? son : ilk).push(d); if (q) { kat(q[0]); kat(q[1]); const l = Math.hypot(q[0] - P.x, q[1] - P.z) || 1, m = Math.min(l, 0.7); P.x += (q[0] - P.x) / l * m; P.z += (q[1] - P.z) / l * m; w.collide(P, 0.42); } } kat(w.yolBoyu(HD[5][0], HD[5][1], 2, 14)); const T = w.trace(100, -40, 2, 14); for (const q of T) { kat(q[0]); kat(q[1]); } }
  o.yol = [ilk, son, oz >>> 0]; return o;
});
for (const k of ['H', 'sdf', 'blocked', 'collide', 'zoneAt']) console.log(k.padEnd(8), kisa(r[k][0], 0), 'ns', r[k][1]);
console.log('yol, yeni hedef', kisa(orta(r.yol[0])), 'ms (en çok', kisa(Math.max(...r.yol[0])) + '), sürerken', kisa(orta(r.yol[1]), 3), 'ms (%95', kisa(orta(r.yol[1], 0.95)) + ', en çok', kisa(Math.max(...r.yol[1])) + ')', r.yol[2]);
await b.close(); process.exit(0);
