// Hazine haritaları: güçlü yaratıklardan ve sandıklardan düşer. Haritadaki çarpının altını kazınca gömü çıkar, bazen de pusu.
import * as T from '../vendor/three.module.min.js';
import * as D from './data.js';
import { merge } from './geo.js';
import { propMat } from './models.js';
import { H, blocked, glowSprite, map, roadDist, terrain, zoneAt } from './world.js';
import { mint, roll } from './esya.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import * as QS from './quest.js';
import { burada } from './sandik.js';
import { G, save, spawnMinion, spill } from './game.js';

const { abs, hypot, sin, cos, random, max, min } = Math, rnd = (a, b) => a + random() * (b - a);
export const MAX = 5, DIG = 2.6; let mound, near = null;
const L = () => (G.S.hz ??= []);
export function init(sc) {
  mound = new T.Group(); const wood = '#7a2f22';
  const m = new T.Mesh(merge([['ball', [0.62, 14], '#5d4630', [0, -0.06, 0], [0, 0, 0], [1.25, 0.3, 1]], ['ball', [0.3, 10], '#6d5439', [0.42, 0.02, 0.26], [0, 0, 0], [1.2, 0.45, 1]], ['rock', [0.13, 4, 1], '#8b857c', [-0.55, 0.05, 0.3]], ['rock', [0.1, 7, 1], '#7c766e', [0.6, 0.04, -0.28]], ['box', [1.15, 0.05, 0.15], wood, [0, 0.16, 0], [0, 0.75, 0.03]], ['box', [1.15, 0.05, 0.15], '#8a3a2a', [0, 0.2, 0], [0, -0.8, -0.03]], ['cyl', [0.035, 0.05, 1.25, 7], '#6b4a2c', [-0.62, 0.55, -0.3], [0.08, 0, 0.1]], ['box', [0.42, 0.26, 0.02], '#b3261c', [-0.45, 1.02, -0.27], [0, 0.2, -0.12], 1, 1.2]]), propMat);
  m.castShadow = m.receiveShadow = true; m.scale.setScalar(1.3); const gl = glowSprite('#ffd98a', 2.6); gl.position.y = 0.5; gl.material.opacity = 0.5; mound.add(m, gl); mound.visible = false; sc.add(mound);
}
// Öteki haritanın gömüleri, oraya dönülene kadar S.hzD içinde bekler
export const reset = () => { near = null; G.dig = null; if (mound) mound.visible = false; const S = G.S, H = [...(S.hz || []), ...(S.hzD || [])]; S.hz = H.filter(burada); S.hzD = H.filter((m) => !burada(m)); };
// Gömünün yeri: seviyeye uygun bir kampın biraz uzağında, düz ve boş toprak
function place(close) {
  const S = G.S, P = G.P, C = D.CAMPS.filter((c) => abs(c[1] - S.lvl) < 4), K = C.length ? C : D.CAMPS.filter((c) => c[1] > 14);
  for (let n = 0; n < 220; n++) {
    const q = K[(random() * K.length) | 0], a = rnd(0, 6.283), r = q[6] + rnd(6, 20), x = q[4] + cos(a) * r, z = q[5] + sin(a) * r, d = hypot(x - P.x, z - P.z);
    if (blocked(x, z, 1.8) || hypot(x, z) < 36 || abs(x) > 208 || abs(z) > 208 || roadDist(x, z) < 4 || d < 30 || (close && n < 120 && d > 120) || L().some((m) => hypot(m.x - x, m.z - z) < 25) || S.sc.L.some((c) => hypot(c.x - x, c.z - z) < 8) || D.SHRINES.some((e) => hypot(x - e[0], z - e[1]) < 8) || D.ELITES.some((e) => hypot(x - e[2], z - e[3]) < 18) || D.STONES.some((e) => hypot(x - e[1], z - e[2]) < 9) || hypot(x - D.ARENA[0], z - D.ARENA[1]) < 26 || hypot(x - D.CHIEF[1], z - D.CHIEF[2]) < 18) continue;
    if (terrain(x, z) < 0 || hypot(terrain(x + 1, z) - terrain(x - 1, z), terrain(x, z + 1) - terrain(x, z - 1)) > 0.7) continue; return { x: +x.toFixed(1), z: +z.toFixed(1), l: min(24, q[2] + 1), k: q[0], s: (random() * 1000) | 0 };
  } return null;
}
export function give(x, z, close) {
  if (L().length >= MAX) return false; const m = place(close); if (!m) return false; L().push(m); G.S.stat.hzb = (G.S.stat.hzb || 0) + 1;
  if (x != null) G.fx.text(x, 2.2, z, '+1 hazine haritası', '#ffd98a', 17); A.play('item'); UI.toast('Hazine haritası buldun. Çantanı aç, çarpının yerine bak.', 3800); UI.sync(); return true;
}
// Yenilen yaratıktan düşme payı; ilki dördüncü seviyeden sonra gecikmeden gelir
export function chance(e) {
  const S = G.S; if (e.minion || S.lvl < 4 || G.run) return; const p = e.dev || e.k === 'boss' ? 0.5 : e.c.elite ? 0.3 : e.az ? 0.15 : e.c.big ? 0.05 : S.stat.hzb ? 0.009 : 0.12; if (random() < p) give(e.x, e.z);
}
export const at = () => { const P = G.P, l = L(); return l.length ? l.reduce((a, m) => (hypot(m.x - P.x, m.z - P.z) < hypot(a.x - P.x, a.z - P.z) ? m : a)) : null; };
export function spots(t) { if (!G.run && near && !G.dig) t(near.x, near.z, 'Kaz', () => { const P = G.P; G.auto = null; G.dig = { t: 0, m: near, x: P.x, z: P.z, n: 0 }; P.dir = Math.atan2(near.x - P.x, near.z - P.z); }); }
export function pose(p, t) { const q = max(0, sin(t * 7.2)); Object.assign(p, { torso: [0.62 + q * 0.22, 0.1], head: [0.12], armR: [-1.05 - q * 0.75, -0.25], foreR: [-0.5 - q * 0.3], weapon: [1.7], armL: [-1 + q * 0.7, 0.25], foreL: [-0.55], legR: [-1.42], shinR: [1.5], legL: [0.22], shinL: [1.72] }); return 0.44; }
function open(m) {
  const S = G.S, l = m.l, fx = G.fx, i = L().indexOf(m); if (i < 0) return; L().splice(i, 1); if (G.mark && hypot(G.mark[0] - m.x, G.mark[1] - m.z) < 3) G.mark = null;
  const it = [mint(roll(m.k, 2.3), l, 2)]; if (random() < 0.55) it.push(mint(roll(m.k, 1.8), l, 1)); const rune = 1 + (random() < 0.5), dust = 1 + (l > 10), iron = 2 + (l >> 2); S.rune += rune; S.dust += dust; S.iron += iron; S.stat.hzn = (S.stat.hzn || 0) + 1;
  A.play('unlock'); setTimeout(() => A.play('rare'), 260); fx.spark(m.x, 0.7, m.z, '#ffd76a', 50, 2.8, 0.18, 6.5, 1, 7); fx.ring(m.x, m.z, 3.8, '#ffd76a', 0.8); fx.flash(m.x, 1, m.z, '#ffd08a', 3.2); spill(m.x, m.z, it, Math.round((45 + 24 * l) * rnd(0.9, 1.25)));
  [[`+${iron} demir`, '#c8d2dc'], [`+${rune} efsun taşı`, '#7fe8d8'], [`+${dust} toz`, '#d9b8ff']].forEach(([a, c], n) => fx.text(m.x, 1.6 + n * 0.5, m.z, a, c, 16));
  if (random() < 0.4) { const n = 2 + (l > 6) + (random() < 0.4), a0 = random() * 6; UI.banner('Pusu!', 'Gömüyü bekleyenler varmış'); A.play('slam', m.x, m.z); for (let j = 0; j < n; j++) { const a = a0 + j / n * 6.283; spawnMinion(m.k, min(l, S.lvl + 1), m.x + cos(a) * 4.6, m.z + sin(a) * 4.6); } } else UI.banner('Gömü bulundu', zoneAt(m.x, m.z).name);
  near = null; UI.sync(); QS.did('hzn'); save(); if (random() < 0.18) give(m.x, m.z);
}
let ck = 0;
export function update(dt) {
  const P = G.P, g = G.dig;
  if (g?.mad) return; // damar kazısı maden.js içinde
  if (g) { g.t += dt; const { m } = g; if (P.state !== 'idle' || hypot(P.x - g.x, P.z - g.z) > 0.7 || P.at) { G.dig = null; return; } if (random() < dt * 16) G.fx.spark(m.x + rnd(-0.3, 0.3), 0.15, m.z + rnd(-0.3, 0.3), '#7a5a38', 3, 1.8, 0.14, 2.6, 0.55, 5); const n = (g.t / 0.87) | 0; if (n > g.n) { g.n = n; A.play('kaz', m.x, m.z); G.fx.puff(m.x, 0.2, m.z, '#8a7050', 3, 0.9, 0.5, 0.4, 0.9, 0.5); } if (g.t >= DIG) { G.dig = null; open(m); } return; }
  if ((ck -= dt) > 0) return; ck = 0.4;
  // Görev alındıysa ve elde harita yoksa bir tane verilir
  if (G.S.sd.carpi && !G.S.sd.carpi.ok && !L().length && !G.run) give(null, null, true);
  const m = G.run ? null : at(), d = m ? hypot(m.x - P.x, m.z - P.z) : 99; near = d < 30 ? m : null; mound.visible = !!near; if (near) { mound.position.set(m.x, H(m.x, m.z), m.z); mound.rotation.y = m.s; }
}
/** Çantadaki parşömen: çevrenin eskitilmiş kesiti, yol izi ve kırmızı çarpı */
export function paint(cv, m) {
  const x = cv.getContext('2d'), w = cv.width, h = cv.height, R = (n) => { const v = sin(m.s * 12.9 + n * 78.2) * 43758.5; return v - Math.floor(v); }, sp = 124, k = w / sp, sh = sp * h / w, cx = max(-240 + sp / 2, min(240 - sp / 2, m.x + (R(1) - 0.5) * sp * 0.5)), cz = max(-240 + sh / 2, min(240 - sh / 2, m.z + (R(2) - 0.5) * sh * 0.4)), X = (a) => (a - cx) * k + w / 2, Z = (b) => (b - cz) * k + h / 2;
  x.save(); x.clearRect(0, 0, w, h); x.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 6.283, s = max(abs(cos(a)), abs(sin(a))), q = 0.965 + 0.03 * R(i % 60 + 5); x.lineTo(w / 2 + cos(a) / s * w / 2 * q, h / 2 + sin(a) / s * h / 2 * q); } x.closePath(); x.clip();
  x.imageSmoothingQuality = 'high'; x.drawImage(map, cx - sp / 2 + 240, cz - sh / 2 + 240, sp, sh, 0, 0, w, h);
  x.globalCompositeOperation = 'saturation'; x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'screen'; x.fillStyle = '#2c2c2c'; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#e9c98c'; x.fillRect(0, 0, w, h);
  const g = x.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.62); g.addColorStop(0, 'rgba(255,240,205,1)'); g.addColorStop(0.55, 'rgba(240,214,168,1)'); g.addColorStop(1, 'rgba(138,86,40,1)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'source-over';
  x.strokeStyle = 'rgba(80,48,22,.22)'; x.lineWidth = 2; for (const f of [0.33, 0.67]) { x.beginPath(); x.moveTo(w * f, 0); x.lineTo(w * f, h); x.stroke(); }
  // Mürekkeple çizilmiş ağaç ve tepeler
  const rock = /Kaya|Kül|Ayaz|Yarık/.test(zoneAt(m.x, m.z).name); x.strokeStyle = 'rgba(74,42,18,.75)'; x.lineWidth = w * 0.0055; x.lineJoin = 'round';
  for (let i = 0; i < 26; i++) { const a = w * (0.07 + 0.86 * R(i * 3 + 40)), b = h * (0.24 + 0.7 * R(i * 3 + 41)), wx = (a - w / 2) / k + cx, wz = (b - h / 2) / k + cz, s = w * (0.017 + 0.01 * R(i * 3 + 42)); if (hypot(a - X(m.x), b - Z(m.z)) < w * 0.11 || terrain(wx, wz) < 0.1 || roadDist(wx, wz) < 5) continue; x.fillStyle = 'rgba(214,176,116,.9)'; x.beginPath(); if (rock ? i % 3 : i % 7 === 0) { x.moveTo(a - s * 1.6, b); x.lineTo(a - s * 0.2, b - s * 2); x.lineTo(a + s * 1.5, b); x.moveTo(a - s * 0.2, b - s * 2); x.lineTo(a + s * 0.1, b - s * 0.7); } else { x.moveTo(a, b); x.lineTo(a, b - s * 0.8); x.moveTo(a - s, b - s * 0.7); x.lineTo(a, b - s * 2.6); x.lineTo(a + s, b - s * 0.7); x.closePath(); } x.fill(); x.stroke(); }
  // En yakın bilinen yerden çarpıya kesik çizgi
  const mk = [...D.SHRINES.map((s) => [s[0], s[1]]), ...D.CAMPS.map((c) => [c[4], c[5]])].filter((q) => abs(q[0] - cx) < sp * 0.44 && q[1] - cz < sh * 0.42 && q[1] - cz > -sh * 0.2).sort((a, b) => hypot(b[0] - m.x, b[1] - m.z) - hypot(a[0] - m.x, a[1] - m.z))[0] || [cx - sp * 0.4, cz + sh * 0.36], a = [X(mk[0]), Z(mk[1])], b = [X(m.x), Z(m.z)], nx = (b[1] - a[1]) * 0.22, nz = -(b[0] - a[0]) * 0.22;
  x.strokeStyle = '#5a2f16'; x.lineWidth = w * 0.009; x.setLineDash([w * 0.028, w * 0.022]); x.lineCap = 'round'; x.beginPath(); x.moveTo(...a); x.quadraticCurveTo((a[0] + b[0]) / 2 + nx, (a[1] + b[1]) / 2 + nz, ...b); x.stroke(); x.setLineDash([]);
  x.strokeStyle = '#b3211a'; x.lineWidth = w * 0.022; const s = w * 0.036; x.beginPath(); x.moveTo(b[0] - s, b[1] - s); x.lineTo(b[0] + s, b[1] + s * 0.9); x.moveTo(b[0] + s * 0.95, b[1] - s); x.lineTo(b[0] - s, b[1] + s); x.stroke();
  x.fillStyle = '#3a1e0a'; x.shadowColor = '#f0d49c'; x.shadowBlur = 8; x.font = `700 ${w * 0.062}px Grenze,serif`; x.textAlign = 'left'; x.fillText(zoneAt(m.x, m.z).name, w * 0.06, h * 0.13); x.textAlign = 'center'; const px = w * 0.91, py = h * 0.17; x.beginPath(); x.moveTo(px, py - w * 0.05); x.lineTo(px + w * 0.018, py); x.lineTo(px, py + w * 0.05); x.lineTo(px - w * 0.018, py); x.closePath(); x.fill(); x.font = `700 ${w * 0.04}px Grenze,serif`; x.fillText('K', px, py + w * 0.092); x.restore();
}
