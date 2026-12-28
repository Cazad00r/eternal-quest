// Yeni bedenin hareketi: gerçek yürüyüş, koşu, bekleyiş, takla ve düşüş kayıtlarını oyunun dövüş duruşlarıyla birleştirir.
// Bacaklar ve gövde kayıttan, silah tutan kol ile vuruşlar eski eklemlerden gelir; ikisi arasında kesintisiz geçilir.
import { oku, yuru, eski, eskiOku, salin, klipSn, klipVar, cevrim, dA, dB, dC, dE, Durus, YUR, ALT, UST, GOV, KOLR, KOLL, ESKI, KPEL, KSP, KSP1, KSP2, KBOY, KBAS, eksen, mul, kar1, yum, donSaf } from './beden.js';
import { ITEMS } from './data.js';
const { sin, cos, min, max, abs, exp, PI, hypot, atan2, floor } = Math, TAU = PI * 2, angD = (a, b) => ((a - b + PI) % TAU + TAU) % TAU - PI;
const q1 = new Float32Array(4), q2 = new Float32Array(4), q3 = new Float32Array(4);
// Listedeki kemikleri dünya ekseninde döndürür
const cevir = (X, L, x, y, z, a) => { if (abs(a) < 0.0005) return; eksen(q1, 0, x, y, z, a); for (const k of L) mul(X.q, k * 4, q1, 0, X.q.slice(k * 4, k * 4 + 4), 0); };
const HEPSI = Array.from({ length: 22 }, (_, i) => i), BC = [14, 15, 16, 17, 18, 19, 20, 21];
// Bel, kalça ile göğüs arasında yumuşak döner
const bel = (X) => { for (const [k, w] of [[KSP, 0.3], [KSP1, 0.65]]) { q2.set(X.q.subarray(KPEL * 4, KPEL * 4 + 4)); q3.set(X.q.subarray(KSP2 * 4, KSP2 * 4 + 4)); kar1(q2, 0, q2, q3, w); X.q.set(q2, k * 4); } };
// Eski duruşun kollarını yeni göğse göre taşır: göğüs ne yöne dönerse kol ve silah da onunla döner
const fark = new Float32Array(4), ek = new Float32Array(4);
function gogus(X, E, w) { ek[0] = -E.q[KSP2 * 4]; ek[1] = -E.q[KSP2 * 4 + 1]; ek[2] = -E.q[KSP2 * 4 + 2]; ek[3] = E.q[KSP2 * 4 + 3]; mul(fark, 0, X.q, KSP2 * 4, ek, 0); q3.set([0, 0, 0, 1]); kar1(fark, 0, fark, q3, 1 - w); }
const QB = new Float32Array(88); // kar1 iki diziyi aynı yerden okur
const tasi = (X, E, L, w) => { if (w <= 0.001) return; for (const k of L) { mul(QB, k * 4, fark, 0, E.q, k * 4); kar1(X.q, k * 4, X.q, QB, w); } };
const JEST = ['bak', 'kol', 'ger', 'boyun', 'toz'];
const yak = (b, n, h, k, dt) => (b[n] = (b[n] || 0) + (h - (b[n] || 0)) * (1 - exp(-k * dt)));
// q: s durum, v hız, yon gidiş yönü (gövdeye göre), gk dövüş duruşu, is kol ağırlığı istenen, rd binek, yat yana eğilme, egim, bak [baş dönüşü], t durum süresi, kes silah taşınıyor mu
export function kur(b, dt, q) {
  const { D, r } = b, X = b.X, on = D.kadin ? 'f.' : 'm.', Y = YUR[D.k], s = q.s, bos = !b.eq?.weapon || q.elbos; eskiOku(r); eski(D, r, dE); b.t += dt;
  const roll = s === 'dodge' || s === 'dead' || s === 'hit', v = yak(b, 'v', roll ? 0 : q.v, q.v > b.v ? 14 : 10, dt), m = yum(v, 0.12, 0.75), geri = abs(q.yon || 0) > 1.85, hz = v > 2.3;
  if (v > 0.05) { const f0 = b.faz; b.faz += (geri ? -1 : 1) * v * dt / cevrim(D, max(0.25, v)); if (floor(f0 * 2) !== floor(b.faz * 2)) b.adimAt = true; }
  // Yer değiştirme ve bekleyiş
  const dy = on + 'dur'; oku(D, dy, salin(dy, b.t), X); if (m < 0.02) { const J = (b.jst ??= { b: 5 + Math.random() * 6 }); if (q.sakin && !J.ad && (J.b -= dt) <= 0) { J.ad = on + JEST[floor(Math.random() * JEST.length)]; J.t = 0; } if (J.ad) { J.t += dt; const sn = klipSn(J.ad); if (!q.sakin) J.t = max(J.t, sn - 0.35); if (J.t >= sn) { J.ad = null; J.b = 9 + Math.random() * 9; } else X.kar(oku(D, J.ad, J.t, dB), yum(J.t, 0, 0.5) * yum(sn - J.t, 0, 0.5)); } } else if (b.jst) { b.jst.ad = null; b.jst.b = max(b.jst.b, 5); }
  const gk = yak(b, 'gk', q.gk || 0, 9, dt), jw = b.jst?.ad ? yum(b.jst.t, 0, 0.4) * yum(klipSn(b.jst.ad) - b.jst.t, 0, 0.4) : 0;
  if (gk > 0.02 && m < 0.98) { oku(D, 'gard', salin('gard', b.t * 0.8), dB); X.kar(dB, gk); }
  if (m > 0.01) X.kar(yuru(D, max(0.2, v), b.faz, dA), m);
  // Yan ve geri gidişte kalça gidilen yöne, göğüs karşıya bakar
  { let a = m > 0.05 ? q.yon || 0 : 0; if (geri) a = angD(a, PI); const y = yak(b, 'yw', max(-1.25, min(1.25, a)), 10, dt); cevir(X, ALT, 0, 1, 0, y * m); cevir(X, [KSP], 0, 1, 0, y * m * 0.6); cevir(X, [KSP1], 0, 1, 0, y * m * 0.3); if (abs(y) > 0.02) donSaf(X.p, y * m); }
  const kosu = yum(v, 2, 3.4); cevir(X, [KSP, KSP1, KSP2, KBOY, KBAS, ...KOLR, ...KOLL], 1, 0, 0, Y.eg * m * (1 - kosu * 0.5) + (q.egim || 0) * m); cevir(X, [KBOY, KBAS], 1, 0, 0, Y.cene - (Y.eg + (q.egim || 0)) * m * 0.5); cevir(X, [KSP2, ...KOLR, ...KOLL], 1, 0, 0, -Y.om);
  if (Y.ac) { cevir(X, KOLR, 0, 0, 1, -Y.ac * (1 - gk)); cevir(X, KOLL, 0, 0, 1, Y.ac * (1 - gk)); }
  if (q.bak) { cevir(X, [KBOY], 0, 1, 0, q.bak * 0.4); cevir(X, [KBAS], 0, 1, 0, q.bak); }
  // Dövüş: gövde ve kollar oyunun duruşlarından; yürürken bacaklar adımını sürdürür
  const vur = yak(b, 'wv', q.vur ? 1 : 0, q.vur ? 30 : 11, dt), tam = yak(b, 'wt', q.tam ? 1 : 0, 26, dt), ayak = vur * (1 - m), gs = max(vur, tam, gk * 0.75);
  if (ayak > 0.01) X.kar(dE, ayak, ALT), X.p.forEach((_, i) => (X.p[i] += (dE.p[i] - X.p[i]) * ayak)); if (gs > 0.01) { X.kar(dE, gs, [KSP2]); X.kar(dE, max(vur, tam), [KBOY, KBAS]); bel(X); } if (tam > 0.01) X.kar(dE, tam);
  gogus(X, dE, 1 - max(vur, tam)); const sir = q.sirt ? 0 : 1, kr = max(vur, tam, gk, bos ? 0 : sir * (1 - (q.dik ? 0 : jw * 0))), cift = b.solG === 'yay' || q.iki, kl = max(vur, tam, gk, q.sol || 0, cift && !bos ? sir : 0);
  yak(b, 'kr', kr, 12, dt); yak(b, 'kl', kl, 12, dt); tasi(X, dE, KOLR, b.kr); tasi(X, dE, KOLL, b.kl);
  // Kollar kayıttan ayrılınca koşunun omuz salınımı elde kalan silaha da yansır
  if (b.kr > 0.5 && m > 0.1 && vur < 0.5) { const a = sin(b.faz * TAU) * 0.10 * m * (1 - vur); cevir(X, KOLR, 1, 0, 0, a); }
  if (q.sag) tasi(X, dE, KOLR, q.sag); if (q.bas0) X.kar(dE, q.bas0, [KBOY, KBAS]);
  if (q.kay) { const [ad, t, w = 1] = q.kay; if (klipVar(ad)) { X.kar(oku(D, ad, t, dC), w); if (w > 0.5) { X.p[0] = 0; X.p[2] = 0; } } }
  if (q.yat) { cevir(X, HEPSI, 0, 0, 1, q.yat); const c = cos(q.yat), k = sin(q.yat), x = X.p[0], y = X.p[1]; X.p[0] = x * c - y * k; X.p[1] = x * k + y * c; }
  // Silahın yönü eski eklemlerin yönüdür; göğüsle birlikte döner
  for (const n of ['weapon', 'off']) { mul(q2, 0, fark, 0, ESKI[n], 0); ESKI[n].set(q2); } const kay = q.kay && (q.kay[2] ?? 1) > 0.5;
  b.kav.R = q.rd ? 60 : q.alet ? 74 : bos || q.sirt ? 26 : 74; b.kav.L = q.rd ? 60 : q.alet ? (q.alet[0] ? 74 : 26) : (b.solG === 'yay' && !bos) || cift ? 72 : b.eq?.shield && !q.sirt && !ITEMS[b.eq.shield]?.w ? 62 : gk > 0.5 || vur > 0.5 ? 52 : 26;
  b.bitir(dt, { sirtta: q.rd, iki: q.alet?.[0], silah: q.rd ? 0 : q.alet ? 1 : kay || bos ? 0 : b.kr, sol: q.rd || q.alet || kay || !(cift && !bos) ? 0 : b.kl, hava: q.hava || (hz && !vur), bas: q.hava || s === 'dodge' ? 0 : hz ? 0 : 1, yuvar: s === 'dodge' });
}
const OLU = 1.35;
// Oyuncu: oyunun durumlarından hareketi seçer
export function oyuncu(P, dt, o) {
  const r = P.rig, b = r.beden, s = P.state, e = r.root.position; b.surulen = true; const dx = e.x - (b.ox ?? e.x), dz = e.z - (b.oz ?? e.z); b.ox = e.x; b.oz = e.z; const L = hypot(dx, dz), v = dt > 0 && L < 3 ? min(8, L / dt) : 0; if (L > 0.004) b.yn = atan2(dx, dz);
  const W = P.W, q = { s, v, yon: v > 0.2 ? angD(b.yn ?? P.yaw, r.root.rotation.y) : 0, gk: s === 'block' ? 1 : P.foeK || 0, sirt: !!r.sheathed, yat: -(P.lean || 0) * 0.8, egim: (P.slope || 0) * 0.16, bak: o.bak || 0, sakin: s === 'idle' && P.foeK < 0.05 && !o.rd && !P.fish && !o.kaz && !(P.drink > 0) && o.oyun, iki: W.tas && !W.uzak && false };
  if (s === 'atk' || s === 'bash' || s === 'spin' || s === 'ult' || s === 'yet' || s === 'inf' || s === 'block') q.vur = 1; if (s === 'ult' || s === 'inf' || (s === 'yet' && o.hava)) { q.tam = 1; q.hava = o.hava; } if (s === 'spin') q.yon = 0;
  if (o.rd || P.fish || o.kaz || o.tam) { q.tam = 1; q.hava = !!o.rd; q.rd = !!o.rd; q.v = o.rd ? 0 : v; }
  if (r.weapon.scale.x < 0.01) q.alet = [o.kaz ? -0.3 : P.fish?.s === 'reel' ? -0.16 : 0]; // elde kazma ya da olta: sol el sapı kavrar
  if (P.drink > 0) q[b.solG === 'yay' && b.eq?.weapon ? 'sag' : 'sol'] = 1, q.bas0 = 1; if (o.jest > 0) { q.sol = max(q.sol || 0, o.jest); q.bas0 = o.jest; q.sakin = false; } if (o.sil > 0) q.sakin = false;
  const hk = (ad, sn) => b.gecis(ad, sn);
  if (s === 'dodge') { q.kay = ['takla', TAK[0] + (TAK[1] - TAK[0]) * min(1, P.t / 0.42)]; hk('dodge', 0.07); } else if (s === 'dead') { q.kay = ['olum', min(klipSn('olum'), P.t * OLU)]; hk('dead', 0.12); } else if (s === 'hit') { const ad = P.vn % 2 ? 'vur1' : 'vur2'; q.kay = [ad, min(klipSn(ad), P.t)]; hk('hit' + (P.t < 0.02 ? 0 : 1), 0.06); } else if (P.grab > 0 && s === 'idle' && v < 0.6) { const n = klipSn('al'); q.kay = ['al', (1 - P.grab / 0.55) * n]; hk('al', 0.12); } else hk(s === 'idle' || s === 'block' ? 'yer' : s + (P.combo || 0), s === 'atk' ? 0.05 : b.son === 'dodge' ? 0.16 : b.son === 'dead' ? 0 : 0.12);
  kur(b, dt, q); P.adimAt = b.adimAt || P.adimAt; b.adimAt = false; if (P.at && o.rd) P.adimAt = false;
}
export const TAK = [0.28, 1.12];
