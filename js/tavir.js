// Tavır: her karakterin kendi adımı, duruşu, silah taşıyışı, dövüş duruşu ve beklerken yaptığı hareket.
// Tavır yalnızca görünüştür; hız, erim ve hasar herkeste aynıdır.
const { sin, cos, abs, min, max, PI, acos, asin, atan2, hypot } = Math;
const mix = (a, b, k) => a + (b - a) * k, ez = (q) => q * q * (3 - 2 * q);

// A adım açısı, K diz kaldırma, eg öne eğim, tw omuz dönüşü, yat omuz yatışı, sx gövdenin basan ayağa kayması, kal kalça yatışı,
// cene başın eğimi (artı: çene aşağıda), bas başın yana yatması, ac bacak açıklığı, uc ayak ucunun dışa bakışı, yuk yere basarken dizin çökmesi, zip yaylanma, cok çömelme,
// omz kolların gövdeden açıklığı, sR ve sL kol salınımı, dur dururken [sağ bacak, sol bacak, açıklık, sağ diz, sol diz, gövde dönüşü], kay ağırlık kaydırma, nef soluk hızı,
// kes kılıç, balta ve topuz taşıyışı; asa ve mızrak taşıyışı; yay yay taşıyışı; g dövüş duruşuna eklenenler, gb dövüşte bacaklar [açıklık, çökme], vur vuruşta [gövde dönüşü çarpanı, eğim, adım]
const TEMEL = { A: 0.62, K: 0.95, eg: 0.1, tw: 0.15, yat: 0.055, sx: 0.03, kal: 0.02, cene: 0, bas: 0, ac: 0.035, uc: 0.06, yuk: 0.12, zip: 0, cok: 0, omz: 0, sR: 0.24, sL: 0.24, dur: [0.2, -0.24, 0.1, 0.14, 0.2, 0.16], kay: 1, nef: 1.7, kes: 'yan', asa: 'dik', yay: 'yan', g: {}, gb: [0, 0], vur: [1, 0, 1] };
const T = (o) => ({ ...TEMEL, ...o });
export const TAVIR = {
  // Kuşatma Gazisi: uzun, ağır ve geniş adım; omuzlar öne dolanır, çene aşağıda, gözler hedefte, kılıcın ucu arkadan yeri yalar
  savasci: T({ A: 0.7, K: 0.82, eg: 0.17, tw: 0.27, yat: 0.1, sx: 0.055, kal: 0.03, cene: 0.12, ac: 0.075, uc: 0.17, yuk: 0.34, omz: 0.13, sR: 0.13, sL: 0.3, dur: [0.16, -0.24, 0.19, 0.16, 0.22, 0.22], kay: 1.2, nef: 1.35, kes: 'surukle', asa: 'yan', g: { torso: [0.1, 0.06], armR: [0.05, -0.1, -0.12], head: [0.06] }, gb: [0.07, 0.12], vur: [1.12, 0.06, 1.15] }),
  // Sınır Genci: hafif ve yaylı; kılıç omuzda
  genc: T({ A: 0.6, K: 1.22, eg: 0.05, tw: 0.17, yat: 0.05, sx: 0.02, kal: 0.025, cene: -0.04, ac: 0.01, uc: 0.04, yuk: 0.06, zip: 0.02, sR: 0.05, sL: 0.42, dur: [-0.1, 0.12, 0.08, 0.2, 0.08, -0.1], kay: 1.7, nef: 2.2, kes: 'omuz', asa: 'omuz', g: { torso: [-0.03, -0.1], armR: [-0.1, 0.1, 0] }, gb: [0, 0.05], vur: [1.05, -0.03, 0.9] }),
  // Bozkır Kızı: dik sırt, tek çizgiye basan çevik adım; kılıç ters tutulur
  bozkir: T({ A: 0.64, K: 1, eg: 0.05, tw: 0.13, yat: -0.035, sx: 0.045, kal: 0.06, cene: -0.02, ac: -0.03, uc: 0.02, yuk: 0.08, sR: 0.16, sL: 0.36, dur: [0.05, -0.2, 0.05, 0.03, 0.3, 0.3], kay: 1.6, nef: 1.9, kes: 'ters', asa: 'yan', yay: 'yan', g: { torso: [-0.05, 0.22], armR: [-0.25, 0.1, -0.05] }, gb: [-0.02, 0.08], vur: [1.15, 0, 1.05] }),
  // Kale Muhafızı: nöbet adımı; gövde oynamaz, kılıç omuz hizasında dik, dururken ucu yerde
  kale: T({ A: 0.62, K: 0.88, eg: 0.02, tw: 0.06, yat: 0.025, sx: 0.02, kal: 0.01, cene: 0.02, ac: 0.02, uc: 0.09, yuk: 0.2, sR: 0.03, sL: 0.34, dur: [0.02, -0.03, 0.12, 0.03, 0.03, 0], kay: 0.25, nef: 1.3, kes: 'asker', asa: 'dik', g: { torso: [0.04, 0.1], armL: [-0.3, 0.05, 0], foreL: [-0.2] }, gb: [0.05, 0.06], vur: [0.92, 0.02, 0.9] }),
  // Yaşlı Usta: az hareket, çok iş; sol el belinin arkasında, kılıç bacağının yanında
  usta: T({ A: 0.57, K: 0.72, eg: 0.12, tw: 0.06, yat: 0.03, sx: 0.025, kal: 0.015, cene: -0.02, ac: 0.02, uc: 0.13, yuk: 0.08, sR: 0.06, sL: 0.03, dur: [0.06, -0.08, 0.07, 0.08, 0.1, 0.05], kay: 0.5, nef: 1.2, kes: 'rahat', asa: 'asa', el: 1, g: { torso: [-0.1, -0.3], armR: [-0.35, 0.15, 0], foreR: [0.35], weapon: [-0.2], armL: [0.55, 0.3, 0.2], foreL: [-0.3], head: [0, 0.2] }, gb: [-0.02, 0], vur: [0.9, -0.04, 0.75] }),
  // Orman İzcisi: çömelik ve sessiz; önce parmak ucu değer, yay önde hazır
  izci: T({ A: 0.62, K: 1.05, eg: 0.26, tw: 0.1, yat: 0.025, sx: 0.025, kal: 0.02, cene: -0.08, ac: 0.02, uc: 0.03, yuk: 0.03, cok: 0.3, burun: 1, sR: 0.08, sL: 0.08, dur: [0.22, -0.3, 0.09, 0.2, 0.28, -0.15], kay: 0.8, nef: 1.6, kes: 'ters', asa: 'yan', yay: 'hazir', g: { torso: [0.12, 0], head: [-0.06] }, gb: [0.03, 0.22], vur: [1, 0.05, 1] }),
  // Bozkır Okçusu: at sırtında büyümüş; bacakları açık, adımı sallantılı, yay yanda
  bozkirok: T({ A: 0.62, K: 0.95, eg: 0.03, tw: 0.2, yat: 0.075, sx: 0.06, kal: 0.045, cene: -0.02, ac: 0.12, uc: 0.24, yuk: 0.14, zip: 0.008, sR: 0.38, sL: 0.16, dur: [0.02, -0.08, 0.21, 0.13, 0.13, 0.12], kay: 1.4, nef: 1.8, kes: 'omuz', asa: 'omuz', yay: 'yan', g: { torso: [-0.02, 0.05] }, gb: [0.1, 0.1], vur: [1.08, 0, 1.1] }),
  // Sınır Keskincisi: acelesi yok; geriye yaslanır, başı gören gözünden yana, yay omuzda
  keskin: T({ A: 0.68, K: 0.74, eg: -0.03, tw: 0.2, yat: 0.05, sx: 0.035, kal: 0.03, cene: 0.05, bas: 0.09, ac: 0.03, uc: 0.14, yuk: 0.1, omz: 0.04, sR: 0.34, sL: 0.05, dur: [0.02, -0.28, 0.1, 0.02, 0.3, -0.25], kay: 1, nef: 1.4, kes: 'surukle', asa: 'omuz', yay: 'omuz', g: { torso: [-0.08, -0.12], head: [0.03, 0.05] }, gb: [0, -0.02], vur: [0.95, -0.05, 0.85] }),
  // Kristal Bilgesi: süzülür gibi; adımı küçük, başı dik, sol eli havada
  kristal: T({ A: 0.6, K: 0.66, eg: 0.02, tw: 0.07, yat: -0.02, sx: 0.03, kal: 0.04, cene: -0.05, ac: -0.03, uc: 0.02, yuk: 0, sR: 0.04, sL: 0.05, dur: [0.02, -0.16, 0.04, 0.02, 0.22, 0.14], kay: 1.1, nef: 1.5, kes: 'asker', asa: 'zarif', el: 2, g: { torso: [-0.08, 0.05], armL: [-0.35, 0.1, 0.1], foreL: [0.35], head: [-0.04] }, gb: [-0.03, 0], vur: [0.95, -0.05, 0.8] }),
  // Rün Ustası: asasına yaslanır; her adımda dibini yere vurur
  run: T({ A: 0.56, K: 0.66, eg: 0.25, tw: 0.08, yat: 0.07, sx: 0.045, kal: 0.03, cene: -0.12, ac: 0.03, uc: 0.18, yuk: 0.14, sR: 0.3, sL: 0.14, dur: [0.1, -0.12, 0.1, 0.12, 0.16, 0.1], kay: 0.6, nef: 1.15, kes: 'rahat', asa: 'asa', g: { torso: [0.08, 0.05], head: [-0.06] }, gb: [0.03, 0.08], vur: [0.95, 0.05, 0.85] }),
  // Kor Büyücüsü: kabadayı yürüyüşü; asa omuzda, sol yumruk sıkılı
  kor: T({ A: 0.67, K: 0.9, eg: 0.03, tw: 0.25, yat: 0.095, sx: 0.045, kal: 0.03, cene: 0.02, ac: 0.055, uc: 0.17, yuk: 0.18, omz: 0.1, sR: 0.06, sL: 0.34, dur: [0.06, -0.14, 0.17, 0.05, 0.1, 0.24], kay: 1.4, nef: 1.9, kes: 'omuz', asa: 'omuz', g: { torso: [0.06, 0.12], armL: [-0.2, 0.05, 0.12] }, gb: [0.06, 0.08], vur: [1.12, 0.03, 1.1] }),
};
export const tavir = (r) => (r.tavir ??= TAVIR[r.look] || TEMEL);

// Elin gövde önünde istenen yüksekliğe (y, yerden) ve ileriye (z) uzanması: omuz ve dirsek açısı
function uzan(r, S, y, z, tx) {
  const U = r.len['arm' + S], L = r.len['fore' + S], dy = r.body.position.y + r['arm' + S].position.y * cos(tx) - y, dz = z - r['arm' + S].position.y * sin(tx), d = max(abs(U - L) + 0.02, min(U + L - 0.005, hypot(dy, dz)));
  const E = acos((U * U + L * L - d * d) / (2 * U * L)), a = acos(max(-1, min(1, (U * U + d * d - L * L) / (2 * U * d)))); return [-atan2(dz, dy) + a - tx, -(PI - E)];
}
// Kılıç, balta ve topuz: [kol, dirsek, silahın yere göre açısı, dışa bakışı]. Açı 0 ileri, 1.57 aşağı, 3.14 geri, -1.57 yukarı
const KES = {
  yan: { d: [[-0.1, 0, -0.3], -0.62, 0.5, -0.22], y: [[0.12, 0.06, -0.32], -0.38, 2.5, -0.3] },
  surukle: { d: [[-0.12, 0.05, -0.34], -0.5, 0.72, -0.55], y: [[0.34, 0.1, -0.38], -0.2, 9, -0.16] },
  omuz: { d: [[-0.5, -0.1, -0.26], -2.12, -2.5, -0.02], y: [[-0.42, -0.1, -0.26], -2.12, -2.5, -0.02] },
  ters: { d: [[0.08, 0, -0.34], -0.5, 3.75, -0.1], y: [[0.2, 0.05, -0.36], -0.62, 3.5, -0.12] },
  asker: { d: null, y: [[0.02, -0.1, -0.34], -1.6, -1.74, -0.16] },
  rahat: { d: [[0.1, 0, -0.26], -0.24, 2.12, -0.12], y: [[0.12, 0.04, -0.27], -0.26, 2.4, -0.14] },
};
const DIK = new Set(['spear', 'staff']);
// Taşıyış: dururken (still) ve yürürken silahın elde duruşu. w evre, m hareket, k yürüyüş payı
export function tut(r, W, p, w, m, rn, t = 0) {
  const V = tavir(r), k = ez(min(1, m * 1.5)), c = sin(w), c2 = cos(w), br = sin(t * V.nef), tx = p.torso[0], free = !r.kalkan || W.sirt || W.ic === 'bow';
  if (DIK.has(W.ic)) {
    const [alt, ust] = r.boy || [-0.7, 0.9], q = V.asa; let el = max(0.75, min(1.25, -alt + 0.02));
    if (q === 'omuz') { p.armR = [-0.36 + c2 * V.sR * m, -0.1, -0.24]; p.foreR = [-2.0]; p.weapon = [-2.3 - p.armR[0] - p.foreR[0] - tx, 0.1]; }
    else if (q === 'yan') { p.armR = [0.04 + c2 * V.sR * 0.8 * m, 0, -0.26]; p.foreR = [-0.42 - 0.08 * m]; p.weapon = [0.12 * (1 - k) + 0.05 * k + c2 * 0.05 * m - p.armR[0] - p.foreR[0] - tx, -0.05]; }
    else {
      // Dik taşıyış: asanın dibi yere değer. 'asa' yürürken adımla birlikte uzanıp basar, 'zarif' gövdeye yakın ve hareketsizdir
      const as = q === 'asa', f = as ? c2 * 0.24 * m : c2 * V.sR * 0.35 * m, kal = as ? max(0, -c) * 0.13 * m : 0.1 * k + abs(c) * 0.015 * m, z = (q === 'zarif' ? 0.4 : 0.36) - f, [a, b] = uzan(r, 'R', el + kal, z, tx);
      p.armR = [a, q === 'zarif' ? 0.02 : 0, q === 'zarif' ? -0.32 : -0.27]; p.foreR = [b]; p.weapon = [-1.571 + (as ? -f * 0.55 : 0.06 * k) - a - b - tx, q === 'zarif' ? -0.26 : -0.2, 0];
    }
    if (rn > 0.01) { const R = { armR: [0.25 + c2 * 0.3, 0.05, -0.34], foreR: [-0.55] }; for (const n in R) p[n] = [0, 1, 2].map((i) => mix(p[n][i] || 0, R[n][i] || 0, rn)); p.weapon = [mix(p.weapon[0], 0.1 - R.armR[0] - R.foreR[0] - tx, rn), mix(p.weapon[1] || 0, -0.12, rn), 0]; }
  } else if (W.ic === 'bow') {
    p.weapon = [0]; p.armR = [0.02 + c2 * V.sR * m, 0, -0.16 - V.omz]; p.foreR = [-0.32 - 0.18 * m - max(0, -c2) * 0.2 * m];
    if (V.yay === 'hazir') { p.armL = [-0.52 - c2 * 0.05 * m, -0.18, 0.2]; p.foreL = [-0.95]; p.off = [0.2 - tx * 0.5, 0.35, -0.75]; p.armR = [-0.42 + c2 * 0.05 * m, 0.42, -0.12]; p.foreR = [-1.35]; }
    else if (V.yay === 'omuz') { p.armL = [-0.42, 0.1, 0.24]; p.foreL = [-2.1]; p.off = [-0.55 - tx, -0.25, 0.35]; }
    else { p.armL = [0.02 - c2 * V.sL * m, 0, 0.24]; p.foreL = [-0.36]; p.off = [0.35 - p.armL[0] - p.foreL[0] - tx - 0.75, 0.12, -0.25]; }
  } else if (W.ic === 'daggers') {
    const ters = V.kes === 'ters' || V.kes === 'rahat', th = ters ? mix(3.7, 3.5, k) : mix(0.62, 2.6, k);
    p.armR = [-0.05 + c2 * V.sR * 1.2 * m, 0.05, -0.3 - V.omz]; p.foreR = [-0.6 - 0.2 * m]; p.armL = [-0.05 - c2 * V.sR * 1.2 * m, -0.05, 0.3 + V.omz]; p.foreL = [-0.6 - 0.2 * m];
    p.weapon = [th - p.armR[0] - p.foreR[0] - tx, -0.2 - (ters ? 0 : sin(k * PI) * 0.7)]; p.off = [th - p.armL[0] - p.foreL[0] - tx, 0.2 + (ters ? 0 : sin(k * PI) * 0.7)];
    if (rn > 0.01) { p.armR[0] += 0.35 * rn; p.armL[0] += 0.35 * rn; }
  } else {
    const K = KES[V.kes], y = K.y, sw = c2 * V.sR * m; let d = K.d, dA, dF, dT, dY;
    if (d) [dA, dF, dT, dY] = d; else { const el = min(1.2, (r.boy?.[1] || 1.2) - 0.05), [a, b] = uzan(r, 'R', el, 0.36, tx); dA = [a, 0.34, -0.02]; dF = b; dT = 1.571; dY = 0; }
    const A = [0, 1, 2].map((i) => mix(dA[i], y[0][i], k)); A[0] += sw + br * 0.02 * (1 - k); A[2] -= V.omz * (d || k > 0.5 ? 1 : 0); let F = mix(dF, y[1], k) - (0.5 + c2 * 0.5) * 0.1 * m, th = y[2], yaw = mix(dY, y[3], k);
    // Sürükleme: silahın ucu tam yerin üstünde kalır, boyu ne olursa olsun
    if (th === 9) { const a = tx + A[0], h = r.body.position.y + r.armR.position.y * cos(tx) - r.len.armR * cos(a) * cos(A[2]) - r.len.foreR * cos(a + F) * cos(A[2]); th = PI - asin(min(0.93, max(0.2, (h - 0.05) / (r.boy?.[1] || 1.2)))); }
    th = mix(dT, th, k); if (abs(y[2] - dT) > 1.2 && V.kes !== 'asker') yaw -= sin(k * PI) * 0.8; // öne ve arkaya geçerken yere değil dışa savrulur
    if (rn > 0.01) { const R = [0.32 + c2 * 0.3, 0.1, -0.42], o = V.kes === 'omuz' || V.kes === 'asker'; if (o) { A[0] = mix(A[0], -0.35 + c2 * 0.1, rn); } else { for (let i = 0; i < 3; i++) A[i] = mix(A[i], R[i], rn); F = mix(F, -0.5 - c2 * 0.12, rn); th = mix(th, V.kes === 'ters' ? 3.4 : 2.72 + c * 0.06, rn); yaw = mix(yaw, -0.34, rn); } }
    p.armR = A; p.foreR = [F]; p.weapon = [th - A[0] - F - tx, yaw];
  }
  // Boş sol el: kalkan yoksa kol salınır; usta elini beline, bilge avucunu öne alır
  if (free && W.ic !== 'bow' && W.ic !== 'daggers') {
    const iki = V.kes === 'asker' && !DIK.has(W.ic) && k < 0.5 && V.el !== 2;
    if (iki) { const el = min(1.2, (r.boy?.[1] || 1.2) - 0.05) - 0.04, [a, b] = uzan(r, 'L', el, 0.38, tx); p.armL = [a, -0.34, 0.02]; p.foreL = [b]; }
    else if (V.el === 1) { p.armL = [0.62 - c2 * 0.03 * m, -0.5, 0.2]; p.foreL = [-1.15]; }
    else if (V.el === 2) { p.armL = [-0.32 + br * 0.03 - c2 * 0.05 * m, 0.12, 0.26]; p.foreL = [-1.25 + br * 0.04]; }
    else { p.armL = [mix(-0.04, 0.04, k) - c2 * V.sL * m, 0, 0.17 + V.omz]; p.foreL = [-0.3 - (0.18 + max(0, c2) * 0.25) * m]; }
    if (rn > 0.01) { p.armL = [mix(p.armL[0], 0.1 - c2 * 0.55, rn), mix(p.armL[1], 0, rn), 0.22]; p.foreL = [mix(p.foreL[0], -1.15, rn)]; }
  }
}

// ---------- Bekleyiş ----------
// Uzun süre dururken arada bir kendine özgü bir hareket yapar. s süre, K anahtar duruşlar; n oyunun elde yaktığı ışığın adı
const kl = (a, f, th, yaw = 0, tx = 0) => ({ armR: a, foreR: [f], weapon: [th - a[0] - f - tx, yaw] });
const KESKIN = new Set(['sword', 'axe', 'mace']);
const BOYUN = { s: 2.6, K: [[0, {}], [0.45, { head: [0.12, 0, 0.36] }], [0.95, { head: [-0.12, 0, -0.38], torso: [0.02, 0.1, -0.05] }], [1.5, { head: [0, 0, 0], torso: [-0.1, 0], armR: [0.1, 0, -0.5], armL: [0.1, 0, 0.5] }], [2.05, { torso: [0.08, 0] }], [2.6, {}]] };
const SAKAL = { s: 3.6, K: [[0, {}], [0.6, { armL: [-0.86, -1.05, 0.08], foreL: [-2.02], head: [0.1, 0.12] }], [1.2, { armL: [-0.7, -1.02, 0.06], foreL: [-1.94], head: [0.06, 0.1] }], [1.8, { armL: [-0.86, -1.05, 0.08], foreL: [-2.02], head: [0.12, 0.05] }], [2.4, { armL: [-0.7, -1.02, 0.06], foreL: [-1.94], head: [0.05, -0.15] }], [3, { armL: [-0.84, -1, 0.08], foreL: [-1.98], head: [0.02, -0.2] }], [3.6, {}]] };
const UFUK = { s: 3.8, K: [[0, {}], [0.6, { armL: [-1.7, -0.98, 0.3], foreL: [-1.98], head: [-0.12, 0.35], torso: [-0.04, 0.2] }], [1.7, { armL: [-1.7, -0.98, 0.3], foreL: [-1.98], head: [-0.12, 0.2], torso: [-0.04, 0.05] }], [2.9, { armL: [-1.7, -0.98, 0.3], foreL: [-1.98], head: [-0.12, -0.45], torso: [-0.04, -0.3] }], [3.8, {}]] };
const AVUC = (n) => ({ s: 3.8, n, K: [[0, {}], [0.7, { armL: [-0.85, -0.12, 0.12], foreL: [-1.12], head: [0.22, 0.2], torso: [0.04, 0.1] }], [2.7, { armL: [-0.95, -0.12, 0.12], foreL: [-1.15], head: [0.18, 0.2], torso: [0.02, 0.1] }], [3.1, { armL: [-0.7, -0.05, 0.16], foreL: [-1.35], head: [0, 0] }], [3.8, {}]] });
const JEST = {
  // Kılıcı kaldırıp ağzına bakar, sonra yana silker
  savasci: { ic: KESKIN, yok: BOYUN, s: 3.4, K: [[0, {}], [0.7, { ...kl([-0.95, 0.35, -0.15], -1.15, -0.75, 0.1), head: [0.12, -0.3], torso: [0.02, -0.1] }], [1.5, { ...kl([-1, 0.4, -0.15], -1.2, -0.95, 0.35), head: [0.02, -0.35], torso: [0.02, -0.15] }], [2, { ...kl([-0.9, 0.3, -0.2], -1.2, -0.7), head: [0.05, -0.2] }], [2.25, { ...kl([0.2, 0, -0.75], -0.15, 1.1, -0.5), torso: [0.12, -0.25], head: [0, 0.1] }], [2.6, { ...kl([0.12, 0, -0.6], -0.2, 1, -0.5), torso: [0.08, -0.15] }], [3.4, {}]] },
  // Kılıcı bileğinde iki tur çevirir ve yeniden omzuna atar
  genc: { ic: KESKIN, yok: BOYUN, s: 2.7, K: [[0, {}], [0.5, { ...kl([-0.55, 0, -0.55], -0.75, 0), torso: [0.02, 0.15], head: [0.05, -0.15] }], [0.75, { ...kl([-0.6, 0, -0.6], -0.7, 0), torso: [0.02, 0.1], head: [0.1, -0.2] }], [1.65, { ...kl([-0.6, 0, -0.6], -0.7, 12.566), torso: [0.02, 0.1], head: [0.08, -0.2] }], [1.95, { ...kl([-0.6, 0, -0.5], -0.9, 12.3), torso: [-0.02, 0] }], [2.7, {}]] },
  bozkir: UFUK, usta: SAKAL,
  // Yumruğunu göğsüne vurup selam durur
  kale: { s: 2.8, K: [[0, {}], [0.4, { armL: [-0.7, 0.3, 0.55], foreL: [-1.5], head: [-0.05, 0] }], [0.62, { armL: [-0.4, -1.02, 0.08], foreL: [-1.84], head: [-0.06, 0], torso: [-0.03, 0] }], [1.8, { armL: [-0.4, -1.02, 0.08], foreL: [-1.84], head: [0.16, 0], torso: [0.05, 0] }], [2.8, {}]] },
  // Diz çöküp izlere bakar
  izci: { s: 3.8, K: [[0, {}], [0.8, { torso: [0.62, -0.1], head: [0.12, 0.1], legR: [-1.42, 0, -0.1], shinR: [1.5], legL: [0.2, 0, 0.08], shinL: [1.7], armR: [-0.75, 0.2, -0.1], foreR: [-0.3] }], [1.7, { torso: [0.6, 0.1], head: [0.05, -0.3], legR: [-1.42, 0, -0.1], shinR: [1.5], legL: [0.2, 0, 0.08], shinL: [1.7], armR: [-0.8, -0.1, -0.1], foreR: [-0.25] }], [2.9, { torso: [0.42, 0.1], head: [-0.42, 0.45], legR: [-1.42, 0, -0.1], shinR: [1.5], legL: [0.2, 0, 0.08], shinL: [1.7], armR: [-0.4, 0, -0.15], foreR: [-0.9] }], [3.8, {}]] },
  bozkirok: UFUK,
  // Başını gören gözüne çevirip uzağı kısarak süzer
  keskin: { s: 3.6, K: [[0, {}], [0.7, { head: [0.06, 0.55, 0.14], torso: [-0.06, 0.12] }], [1.9, { head: [0.08, 0.6, 0.16], torso: [-0.06, 0.14] }], [2.3, { head: [-0.04, -0.2, -0.1], torso: [-0.04, -0.1], armR: [0.05, 0, -0.42], foreR: [-0.7] }], [2.9, { head: [0.02, -0.25, -0.05] }], [3.6, {}]] },
  kristal: AVUC('kristal'), kor: AVUC('kor'),
  run: { ...SAKAL, n: 'run' },
};
export const jest = (r, W) => { const j = JEST[r.look] || BOYUN; return j.ic && !j.ic.has(W.ic) ? j.yok : j; };
// Dövüş bitince: silahı yana silkip indirir
export const SILK = { s: 1.25, K: [[0, {}], [0.22, { ...kl([-1.25, 0.3, -0.3], -0.9, -0.4), torso: [0, 0.25] }], [0.38, { ...kl([0.12, 0, -0.85], -0.08, 1.05, -0.55), torso: [0.14, -0.3], head: [0, 0.2] }], [0.75, { ...kl([0.08, 0, -0.75], -0.12, 1, -0.5), torso: [0.1, -0.22], head: [0, 0.15] }], [1.25, {}]] };
export const silkinir = (W) => KESKIN.has(W.ic);
