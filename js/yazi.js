// Savaş yazıları: sayılar ve sözler açılışta birer kez çizilir, savaşta yalnızca hazır resimler taşınır.
// Böylece hem gösterişli dururlar hem de her karede yazı çizmekten ucuzdurlar.
const { sin, cos, min, max, PI, abs, exp } = Math, P2 = PI * 2;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), yay = (t) => 1 + 1.9 * (t - 1) ** 3 + 0.9 * (t - 1) ** 2; // hafif aşıp yerine oturan geçiş
// Her biçim: [üst renk, orta, alt, kenar, dış parıltı ya da null, eğiklik]
const B = {
  vur: ['#ffffff', '#fff1cf', '#e2b36a', '#2a1606', null, 0],
  krit: ['#fffbe0', '#ffc62e', '#ff3a12', '#4a0a04', 'rgba(255,96,20,.95)', -0.12],
  son: ['#fffdf0', '#ffb347', '#f0641e', '#3a1204', 'rgba(255,150,40,.7)', -0.08],
  yara: ['#ffd9cf', '#ff5a45', '#b3150f', '#2c0404', null, 0],
  sifa: ['#f2ffe9', '#8dff9a', '#22b35a', '#06301a', 'rgba(70,255,140,.45)', 0],
  blok: ['#ffffff', '#a9d8ff', '#3f7fd0', '#08203f', 'rgba(90,170,255,.6)', 0],
  kacin: ['#f4fff2', '#7dffb0', '#17b878', '#04301f', 'rgba(60,255,170,.55)', -0.16],
  seri: ['#fffdf0', '#ffdc74', '#e08a1c', '#3a1c02', 'rgba(255,190,60,.7)', -0.1],
  seri2: ['#ffffff', '#8fe6ff', '#2a78ff', '#061a44', 'rgba(80,180,255,.8)', -0.1],
  seri3: ['#ffffff', '#f0a6ff', '#8a2be2', '#22063f', 'rgba(200,100,255,.85)', -0.1],
};
const EM = 46, K = new Map(), S = new Map(); let dpr = 2;
const FN = '700 46px Grenze,serif', FS = '700 46px "Fira Sans Condensed",sans-serif';
const olc = document.createElement('canvas').getContext('2d');
function hex(c, k) { const n = parseInt(c.slice(1), 16), f = (s) => clamp(((n >> s) & 255) * k, 0, 255) | 0; return `rgb(${f(16)},${f(8)},${f(0)})`; }
// Tek renkle gelen yazılar (eşya, deneyim, element) aynı kabartmayı kendi renginde alır
const bicim = (b) => B[b] || (B[b] = ['#ffffff', b, hex(b, 0.72), hex(b, 0.13), null, 0]);
function ciz(b, s, font) {
  const k = b + '|' + s + (font === FS ? 'f' : ''); let q = K.get(k); if (q) { if (s.length > 1) { K.delete(k); K.set(k, q); } return q; }
  const [a1, a2, a3, kn, isik] = bicim(b), pad = isik ? 20 : 9; olc.font = font; const w = olc.measureText(s).width, W = w + pad * 2, H = EM * 1.2 + pad * 2, c = document.createElement('canvas'); c.width = Math.ceil(W * dpr); c.height = Math.ceil(H * dpr);
  const x = c.getContext('2d'); x.scale(dpr, dpr); x.font = font; x.lineJoin = 'round'; x.textBaseline = 'alphabetic'; const y = pad + EM * 0.9;
  if (isik) { x.save(); x.shadowColor = isik; x.shadowBlur = 15 * dpr; x.lineWidth = 6; x.strokeStyle = kn; x.strokeText(s, pad, y); x.strokeText(s, pad, y); x.restore(); }
  x.lineWidth = 10; x.strokeStyle = 'rgba(8,5,6,.82)'; x.strokeText(s, pad, y + 1.6); x.lineWidth = 6.4; x.strokeStyle = kn; x.strokeText(s, pad, y);
  const g = x.createLinearGradient(0, y - EM * 0.68, 0, y + EM * 0.06); g.addColorStop(0, a1); g.addColorStop(0.42, a2); g.addColorStop(1, a3); x.fillStyle = g; x.fillText(s, pad, y);
  // Metal ağzı: üst kenarda ince ışık, ortada ufuk çizgisi
  x.save(); x.globalCompositeOperation = 'source-atop'; x.lineWidth = 1.3; x.strokeStyle = 'rgba(255,255,255,.75)'; x.save(); x.beginPath(); x.rect(0, 0, W, y - EM * 0.36); x.clip(); x.strokeText(s, pad, y + 0.9); x.restore(); x.restore();
  q = { c, w, W, H, pad }; K.set(k, q); if (K.size > 260) for (const [n] of K) if (n.split('|')[1].length > 1) { K.delete(n); break; } return q;
}
// Işıma, yıldız ve halka resimleri
function isima(ad) {
  let q = S.get(ad); if (q) return q; const [tur, r, g, b] = ad.split(','), n = 160, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), col = (a) => `rgba(${r},${g},${b},${a})`; x.translate(n / 2, n / 2);
  if (tur === 'yildiz') {
    const h = x.createRadialGradient(0, 0, 0, 0, 0, n / 2); h.addColorStop(0, col(0.75)); h.addColorStop(0.35, col(0.28)); h.addColorStop(1, col(0)); x.fillStyle = h; x.fillRect(-n / 2, -n / 2, n, n);
    for (let i = 0; i < 14; i++) { const u = i % 3 === 0 ? 0.5 : i % 3 === 1 ? 0.33 : 0.4, w = i % 3 === 0 ? 5 : 3; x.save(); x.rotate(i * P2 / 14 + (i % 2) * 0.13); const l = x.createLinearGradient(0, 0, n * u, 0); l.addColorStop(0, 'rgba(255,255,255,.95)'); l.addColorStop(0.4, col(0.8)); l.addColorStop(1, col(0)); x.fillStyle = l; x.beginPath(); x.moveTo(0, -w); x.lineTo(n * u, 0); x.lineTo(0, w); x.fill(); x.restore(); }
  } else { const h = x.createRadialGradient(0, 0, n * 0.3, 0, 0, n * 0.49); h.addColorStop(0, col(0)); h.addColorStop(0.72, col(0.5)); h.addColorStop(0.86, 'rgba(255,255,255,.9)'); h.addColorStop(1, col(0)); x.fillStyle = h; x.fillRect(-n / 2, -n / 2, n, n); }
  S.set(ad, c); return c;
}
// Açılışta: sık kullanılan bütün parçalar hazırlanır
export async function hazirla(oran) {
  dpr = min(2.5, max(1.5, oran || 2)); K.clear(); etSil(); try { await Promise.all([document.fonts.load(FN, '0123456789İĞŞç'), document.fonts.load(FS, '0123456789İĞŞç')]); } catch { /* yazı tipi gelmezse tarayıcınınki kullanılır */ }
  for (const b of ['vur', 'krit', 'son', 'yara', 'sifa']) for (const h of '0123456789') ciz(b, h, FN); ciz('yara', '-', FN); ciz('sifa', '+', FN);
  for (const b of ['seri', 'seri2', 'seri3']) for (const h of '0123456789x') ciz(b, h, FN);
  for (const [b, s] of [['krit', 'KRİTİK'], ['son', 'BİTİRİŞ'], ['blok', 'BLOK'], ['blok', 'KUSURSUZ BLOK'], ['kacin', 'KAÇINDIN'], ['seri', 'SERİ'], ['seri2', 'SERİ'], ['seri3', 'SERİ'], ['son', 'DENGESİ BOZULDU'], ['seri', 'DİRENDİN']]) ciz(b, s, FN);
  // Etiket tuvalleri baştan açılır: dövüşte yeni ad yazılırken tuval açma beklemesi olmaz
  if (!BOSK.length && !EL.length) for (let i = 0; i < 56; i++) { const c = document.createElement('canvas'); c.width = 150 * dpr; c.height = 24 * dpr; c.x = c.getContext('2d'); c.x.clearRect(0, 0, 1, 1); BOSK.push(c); }
  for (const c of ['255,120,30', '90,190,255', '200,110,255', '80,255,160', '255,205,90']) { isima('yildiz,' + c); isima('halka,' + c); }
}
// Ad, seviye ve can yazıları: her yazı bir kez çizilir, karelerde yalnız resmi taşınır. Eskiyen resmin tuvali yenisine verilir, savaşta yeni tuval açılmaz
// Arama önce metne, sonra renk ve yazı tipine bakar: her karede yüzlerce anahtar yazısı kurulmaz. EL giriş sırasını tutar
const BOSK = [], ET = new Map(), EL = [], EN = 150; let etD = 2;
function etSil() { ET.clear(); for (const q of EL) q.at = 1; EL.length = 0; }
export const etOlcek = (d) => { if (d !== etD) { etD = d; etSil(); } };
export function et(t, col, font, lw = 4) {
  let A = ET.get(t), q = null; if (A) for (let i = 0; i < A.length; i++) { q = A[i]; if (q.col === col && q.lw === lw && q.font === font) { q.n = son0; return q; } }
  olc.font = font; const px = parseFloat(font.slice(font.indexOf(' '))) || 13, w = olc.measureText(t).width, p = lw / 2 + 1, W = Math.ceil((w + p * 2) * etD), H = Math.ceil((px * 1.45 + p * 2) * etD); let c = null;
  if (EL.length >= EN) { let i0 = -1; for (let i = 0; i < EL.length; i++) { const b = EL[i]; if (b.n < son0 - 30 && (i0 < 0 || b.n < EL[i0].n)) { i0 = i; if (b.n < son0 - 900) break; } } if (i0 >= 0) { const e0 = EL.splice(i0, 1)[0], B = ET.get(e0.t); e0.at = 1; if (B.length > 1) B.splice(B.indexOf(e0), 1); else ET.delete(e0.t); A = ET.get(t); c = e0.c; } }
  if (!c) c = BOSK.pop() || document.createElement('canvas'); if (c.width < W || c.height < H) { c.width = Math.max(c.width, W); c.height = Math.max(c.height, H); }
  const x = (c.x ??= c.getContext('2d')); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.setTransform(etD, 0, 0, etD, 0, 0); x.font = font; x.lineJoin = 'round'; x.lineWidth = lw; x.strokeStyle = 'rgba(8,12,20,.88)'; const y = p + px * 1.08; x.strokeText(t, p, y); x.fillStyle = col; x.fillText(t, p, y);
  q = { c, w, p, y, W, H, n: son0, t, col, font, lw, at: 0 }; if (A) A.push(q); else ET.set(t, [q]); EL.push(q); return q;
}
// Sahibinde duran etiket: yazısı aynıysa aranmadan kullanılır. at: resmi başka yazıya verildi
export const etTut = (q, t, col, font, lw = 4) => { if (q && !q.at && q.t === t && q.col === col && q.font === font && q.lw === lw) { q.n = son0; return q; } return et(t, col, font, lw); };
let son0 = 0; export const etKare = () => { son0++; };
/** Hazır yazıyı sol kenarı X, taban çizgisi Y olacak biçimde basar; nokta aralığına oturtulduğu için bulanmaz */
export const etBas = (x, q, X, Y) => x.drawImage(q.c, 0, 0, q.W, q.H, Math.round((X - q.p) * etD) / etD, Math.round((Y - q.y) * etD) / etD, q.W / etD, q.H / etD);
// Kazanç ve durum sözleri: içeriği hep değiştiği için aynı hazır yazı düzenini kullanır. px: olağan boy, s: o anki büyüme
function kazanc(x, col, t, px, s, X, Y) { const q = et(t, col, `700 ${Math.round(px)}px "Fira Sans Condensed",sans-serif`, px > 16 ? 5 : 4); x.drawImage(q.c, 0, 0, q.W, q.H, X - (q.w / 2 + q.p) * s, Y - q.y * s, q.W / etD * s, q.H / etD * s); return q.w * s; }
// Sayı: hane hane yerine oturur
function sayi(x, b, s, px, X, Y, t, sap = 0) {
  const o = px / EM, e = bicim(b)[5], L = [...s].map((h) => ciz(b, h, FN)), ara = -1.2; let w = L.reduce((a, q) => a + (q.w + ara) * o, 0), u = X - w / 2; x.save(); if (e) { x.translate(X, Y); x.transform(1, 0, e, 1, 0, 0); x.translate(-X, -Y); }
  L.forEach((q, i) => { const p = sap ? clamp((t - i * sap) / 0.11) : 1, k = p < 1 ? 0.3 + 0.7 * yay(p) : 1; if (p > 0) { const W = q.W * o * k, H = q.H * o * k; x.drawImage(q.c, u + q.w * o / 2 - W / 2, Y - EM * 0.34 * o - H * 0.5, W, H); } u += (q.w + ara) * o; }); x.restore(); return w;
}
function soz(x, b, s, px, X, Y, font = FN) { const q = ciz(b, s, font), o = px / EM, e = bicim(b)[5]; x.save(); x.translate(X, Y); if (e) x.transform(1, 0, e, 1, 0, 0); x.drawImage(q.c, -q.W * o / 2, -EM * 0.34 * o - q.H * o * 0.5, q.W * o, q.H * o); x.restore(); return q.w * o; }
const isik = (x, ad, X, Y, r, a, d = 0) => { if (a <= 0.01) return; x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = min(1, a); x.translate(X, Y); if (d) x.rotate(d); x.drawImage(isima(ad), -r, -r, r * 2, r * 2); x.restore(); };
const RENK = { krit: '255,120,30', son: '255,205,90', blok: '90,190,255', kacin: '80,255,160', seri: '255,205,90', seri2: '90,190,255', seri3: '200,110,255' };
export const OMUR = { vur: 0.85, krit: 1.2, son: 1.25, yara: 0.85, sifa: 1.05, blok: 0.95, kacin: 0.95, seri: 1.5, seri2: 1.6, seri3: 1.7 };
// Ekrandaki bütün savaş yazıları. scr: dünya noktasını ekrana çevirir
export function yaz(x, L, scr) {
  for (const f of L) {
    const b = f.st, om = f.om, k = f.t / om, [x0, y0] = scr(f.x, f.y, f.z), px = f.size * 1.14; let X = x0, Y = y0 - 8 - (f.kat || 0) * 17, s = 1; x.globalAlpha = clamp((1 - k) * 3.4);
    if (b === 'krit' || b === 'son') {
      // Büyükten yerine çakılır, çevresinde ışık patlar, sonra ağırca yükselir
      const v = clamp(f.t / 0.1), tit = f.t < 0.2 ? (0.2 - f.t) * 26 : 0; s = f.t < 0.1 ? 2.5 - 1.6 * v * v : 0.9 + 0.1 * yay(clamp((f.t - 0.1) / 0.16)); X += f.dx * 0.5 * clamp(f.t / 0.3) + sin(f.t * 95) * tit; Y -= 16 + 30 * k + cos(f.t * 83) * tit * 0.6; const g = max(0, 1 - f.t / 0.42), r = px * (1.5 + f.s.length * 0.18);
      isik(x, 'yildiz,' + RENK[b], X, Y - px * 0.3, r * (0.75 + 0.5 * (1 - g)), g * 0.95, f.rot + f.t * 0.9); isik(x, 'halka,' + RENK[b], X, Y - px * 0.3, r * (0.35 + 2.4 * f.t), max(0, 1 - f.t / 0.3) * 0.8);
      (f.soz ? soz : sayi)(x, b, f.s, px * s, X, Y); if (f.ust && f.t > 0.07) { const q = clamp((f.t - 0.07) / 0.13); soz(x, b, f.ust, px * 0.52 * (1.6 - 0.6 * q), X, Y - px * (0.72 + 0.1 * q)); }
    } else if (b === 'vur') { const u = clamp(f.t / 0.5); s = f.t < 0.12 ? 0.55 + 0.45 * yay(f.t / 0.12) + 0.2 * sin(f.t / 0.12 * PI) : 1; X += f.dx * u; Y -= 58 * u - 34 * u * u + 6 * k; sayi(x, b, f.s, px * s, X, Y, f.t, f.s.length > 2 ? 0.02 : 0); }
    else if (b === 'yara') { const q = f.t < 0.16 ? (0.16 - f.t) * 40 : 0; s = f.t < 0.08 ? 1.5 - 0.5 * f.t / 0.08 : 1; X += sin(f.t * 90) * q; Y += 26 * k * k - 6; sayi(x, b, f.s, px * s, X, Y); }
    else if (b === 'sifa') { s = 0.7 + 0.3 * yay(clamp(f.t / 0.2)); X += sin(f.t * 5) * 5; Y -= 44 * k ** 0.7; sayi(x, b, f.s, px * s, X, Y); }
    else if (RENK[b]) {
      // Blok, kaçınma ve seri sözleri: açılıp otururken arkasından ışık şeridi geçer
      const v = clamp(f.t / 0.14); s = 0.5 + 0.5 * yay(v); if (b === 'kacin') X -= (1 - v) * 46; Y -= 20 + 16 * k; isik(x, 'yildiz,' + RENK[b], X, Y - px * 0.3, px * (1.4 + 1.6 * v), max(0, 1 - f.t / 0.35) * 0.8, f.rot); isik(x, 'halka,' + RENK[b], X, Y - px * 0.3, px * (0.5 + 6 * f.t), max(0, 1 - f.t / 0.32) * 0.7);
      const w = soz(x, b, f.s, px * s, X, Y); if (f.alt) kazanc(x, '#ffe9b9', f.alt, 15, 1, X, Y + px * 0.62); if (f.t > 0.1 && f.t < 0.5) { const q = (f.t - 0.1) / 0.4; isik(x, 'yildiz,255,205,90', X - w / 2 + w * q, Y - px * 0.34, px * 0.55, sin(q * PI) * 0.5, 0.3); }
    } else { s = f.t < 0.1 ? 0.6 + 0.4 * yay(f.t / 0.1) : 1; X += f.dx * 0.5 * k; Y -= 42 * k ** 0.55; kazanc(x, bicim(b)[1], f.s, px * 1.06, s, X, Y); }
  }
  x.globalAlpha = 1;
}
// Av serisi göstergesi: x5 gibi sayaç, altında kalan süre. n arttıkça renk değişir
let gor = 0, sonT = 0, son = 0, vur = 9, onc = 0;
export const kademe = (n) => (n >= 15 ? 'seri3' : n >= 8 ? 'seri2' : 'seri');
export function sayac(x, n, kalan, X, Y, t) {
  const dt = clamp(t - sonT, 0, 0.1); sonT = t; const on = n > 1 && kalan > 0; gor += ((on ? 1 : 0) - gor) * (1 - exp(-(on ? 16 : 5) * dt)); if (on && n !== onc) { vur = 0; onc = n; } if (!on) onc = 0; vur += dt; if (on) son = n; if (gor < 0.02 || son < 2) return;
  const b = kademe(son), g = max(0, 1 - vur / 0.35), px = min(50, 32 + son * 0.9), s = 1 + g * g * 0.55, sal = son >= 8 ? sin(t * 9) * 0.8 : 0; x.save(); x.globalAlpha = gor; X -= (1 - gor) * 26;
  isik(x, 'yildiz,' + RENK[b], X + 24, Y - px * 0.3, px * (1.2 + g), (0.2 + 0.7 * g) * gor, t * 0.5); if (g > 0) isik(x, 'halka,' + RENK[b], X + 24, Y - px * 0.3, px * (0.6 + 1.6 * (1 - g)), g * 0.8);
  x.globalAlpha = gor; const w = sayi(x, b, 'x' + son, px * s, X + 26 + sal, Y); soz(x, b, 'SERİ', 17, X + 26 + w / 2 + 22, Y - 2); const u = 74, k = clamp(kalan); x.fillStyle = 'rgba(6,9,16,.75)'; x.beginPath(); x.roundRect(X - 2, Y + 7, u + 4, 6, 3); x.fill();
  x.fillStyle = k < 0.3 && sin(t * 16) > 0 ? '#ffffff' : bicim(b)[1]; x.beginPath(); x.roundRect(X, Y + 9, max(2, u * k), 2.6, 1.3); x.fill(); x.restore();
}
