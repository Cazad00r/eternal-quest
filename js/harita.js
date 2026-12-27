// Dünya haritası: oyunun kendi sahnesinden kuşbakışı çizilmiş görüntü (araclar/harita.cjs) üstünde sürüklenen, yakınlaşan canlı harita.
// Tuval ekran boyundadır; yazı ve simgeler her yakınlıkta aynı keskinlikte ve boyda kalır.
import { V } from './yer.js';
import { indir } from './indir.js';
import * as D from './data.js';
import { G, settings, target } from './game.js';
import { ICONS } from './icons.js';
import { map, walkTo, trace, zoneAt } from './world.js';
import * as QS from './quest.js';
import * as HZ from './hazine.js';
import * as EV from './ev.js';
import { ADALAR } from './bolum3.js';
import { hedef } from './gorev.js';
import * as MD from './maden.js';
import { MADEN } from './denge.js';
import * as UI from './ui.js';
import { play } from './audio.js';

const $ = (i) => document.getElementById(i), { min, max, hypot, round, PI } = Math, HALF = 240;
export const view = { x: 0, z: 0, k: 0, sel: null, list: false }; let cv, cx, w = 0, h = 0, dp = 1, raf = 0, big = null, small = null, path = null, pts = [], vx = 0, vz = 0, redraw = () => {};
const HAZ = {}, load = (n) => { const i = new Image(); i.decoding = 'async'; i.src = HAZ[n] || `doku/${n}${V ? '-v' : ''}.webp`; return i.decode().then(() => i, () => null); };
let loading; export const mini = () => { loading ??= load('harita-k').then((i) => { if (!i) return; small = document.createElement('canvas'); small.width = small.height = 960; const q = small.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(i, 0, 0, 960, 960); }); return small || map; };

// Açılışta çağrılır: iki harita resmi iner ve bellekte sıkıştırılmış durur, küçük harita hazır çizilir
export async function onyukle() { await Promise.all(['harita', 'harita-k'].map(async (n) => { try { HAZ[n] = URL.createObjectURL(await indir(`doku/${n}${V ? '-v' : ''}.webp`, 'dosya')); } catch { /* açılınca yeniden denenir */ } })); mini(); await loading; }

// ---------- Simgeler ----------
const icon = (n) => `<svg viewBox="0 0 512 512" fill="currentColor" aria-hidden="true">${ICONS[n]}</svg>`;
const P2 = {}, glyph = (n) => (P2[n] ??= [...(ICONS[n] || ICONS.compass).matchAll(/ d='([^']+)'/g)].map((m) => new Path2D(m[1])));
const JOB2 = { otto: ['smith', 'Gemi ustası, demirci'], hugo: ['rune', 'Cam ve efsun ustası'], greta: ['potion', 'Hancı, iksirci'], nell: ['hunt', 'Sazcı, avcı'], corvin: ['chest', 'Liman Beyi, zırh satar'], maeve: ['sword', 'Kaçakçı, silah satar'], isolde: ['book', 'Sekizinci bekçi'] };
const JOB = { borin: ['smith', 'Demirci'], silahci: ['sword', 'Silah satıcısı'], zirhci: ['chest', 'Zırh satıcısı'], mira: ['potion', 'İksirci'], efsuncu: ['rune', 'Efsuncu'], seyis: ['horse', 'Seyis'], deniz: ['fish', 'Balıkçı'], can: ['hunt', 'Avcı'], elara: ['book', 'Bilge'], ada: ['wheat', 'Çiftçi'], sarp: ['scroll', 'Keşiş'] };
const TYPE = { shr: ['#123a55', '#b9ecff', 'Sunaklar', 'shrine'], npc: ['#1d4a34', '#b6f5c8', 'Köylüler', 'village'], mob: ['#4a2a1c', '#ffc79a', 'Yaratıklar', 'paw'], boss: ['#5c1f16', '#ffce7a', 'Güçlüler', 'crown'], mdn: ['#2a323c', '#dfe7ee', 'Madenler', 'hammer'], ev: ['#5a3a08', '#ffe08a', 'Etkinlikler', 'bolt'] };
const on = (t) => settings.harF?.[t] !== 0;
function collect() {
  const S = G.S, L = [], add = (t, x, z, ic, n, sub, o = {}) => on(t) && L.push({ t, x, z, ic, n, sub, ...o });
  // Yaratık kampları: aynı türün yakın kampları tek simgede toplanır
  const C = []; for (const [k, a, b, , x, z] of D.CAMPS) { const c = C.find((q) => q.k === k && hypot(q.x / q.c - x, q.z / q.c - z) < 34); if (c) { c.x += x; c.z += z; c.c++; c.a = min(c.a, a); c.b = max(c.b, b); } else C.push({ k, a, b, x, z, c: 1 }); }
  for (const d of MD.L) { const m = MADEN[d.t], a = MD.acik(d.t), f = MD.dolu(d); add('mdn', d.x, d.z, 'hammer', `${m.ad} damarı`, a ? (f ? 'Kazılmayı bekliyor' : 'Kazıldı, bir süre sonra yenilenir') : `${m.us}. kazma ustalığı gerekir`, { r: 8, c: ['#232b35', m.c], lo: 1.5, off: !a || !f }); }
  for (const c of C) add('mob', c.x / c.c, c.z / c.c, 'paw', D.ENEMIES[c.k].name, `Seviye ${c.a === c.b ? c.a : `${c.a}-${c.b}`}`, { lo: 1.15, r: 10, hot: c.a <= S.lvl + 1 && c.b >= S.lvl - 2 });
  for (const [l, x, z] of D.YUVA) add('boss', x, z, 'gem', 'Cam Yuva', `Seviye ${l}. Kırılınca koloni dağılır`, { r: 9, c: ['#15444c', '#d5fbff'], lo: 1 });
  for (const [, x, z] of D.STONES) add('boss', x, z, 'gem', 'Kristal Taşı', 'Kırınca çevresindeki yaratıklar gelir', { r: 9, c: ['#3a1f5c', '#d9b8ff'], lo: 1 }); for (const [l, x, z] of D.RIFTS) add('boss', x, z, 'rift', 'Gölge Çatlağı', `Seviye ${l}`, { r: 9, c: ['#251a4a', '#a58cff'], lo: 1.6 });
  { const b = S.ev?.s || 0; if (!V && (b || S.lvl >= EV.BAS[0][2])) add('ev', ...EV.YER, 'village', b ? 'Kendi evin' : 'Satılık ev', b ? EV.BAS[b - 1][0] : `${EV.BAS[0][1]} altın`, { r: 13, c: ['#4a2a10', '#ffd9a0'], big: 1 }); }
  if (!V) add('boss', ...D.PORTAL, 'rift', 'Gölge Yarığı', 'Kat kat zorlaşan zindanın kapısı', { r: 12, c: ['#251a4a', '#c3b0ff'] });
  // Kararı verilen adalar: onarılan köydür, düşenin yerinde zindan vardır
  if (V) for (const [k, ad, x, z] of ADALAR) { const s = S.sec?.[k]; if (s) add('ev', x, z, s === 'onar' ? 'village' : 'rift', s === 'onar' ? ad : `${ad} Enkazı`, s === 'onar' ? 'Kurtardığın köy, sofrasında can ve iksir yenilenir' : 'Düşen adanın zindanı, on dakikada bir girilir', { r: 12, c: s === 'onar' ? ['#2a3a14', '#ffe0a0'] : ['#1c2a4a', '#a8ccff'], big: 1 }); }
  for (const [k, l, x, z] of D.ELITES) add('boss', x, z, 'crown', D.ENEMIES[k].name, `Seviye ${l}${S.kc[k] ? `, ${S.kc[k]} kez yendin` : ', henüz yenmedin'}`, { r: 12, big: 1 });
  for (const n of G.npcs) if (!n.away) { const j = JOB2[n.k] || JOB[n.k] || ['speak', 'Köylü'], m = QS.mark(n); add('npc', n.x, n.z, j[0], n.n, j[1], { r: 11, lo: hypot(n.x, n.z) < 30 ? 2 : 0, mark: m?.[0] === '…' ? null : m }); }
  D.SHRINES.forEach(([x, z, n], i) => { const k = S.shr.includes(i); add('shr', x, z, 'shrine', n, k ? 'Sunak, buraya anında gidebilirsin' : 'Bu sunağı henüz bulmadın', { r: 13, go: i, off: !k, big: 1 }); });
  const E = (q, i, n, sub, c) => q?.s && add('ev', q.x, q.z, i, n, sub, { r: 14, c: ['#0c1520', c], big: 1, hot: 1 }); E(G.gt, 'bolt', 'Gök taşı', 'Kırınca efsun taşı ve eşya saçar', '#ff8a3a'); E(G.bk, 'rift', 'Gece baskını', 'Üç dalga ve bir öncü', '#ff6fe0'); E(G.dev, 'skull', 'Dünya devi', 'Gezginler de yardıma geliyor', '#ff5a48'); E(G.yl, 'step', 'Yol karşılaşması', 'Başı dertte biri var', '#ffd76a');
  for (const c of S.sc.L) if (c.h && c.s < 2) add('ev', c.x, c.z, c.s ? 'key' : 'lock', 'Kilitli sandık', c.s ? 'Anahtarı sende' : 'Anahtar muhafızında', { r: 12, c: ['#3a2410', c.s ? '#ffe08a' : '#d9a066'] });
  for (const m of S.hz || []) add('ev', m.x, m.z, 'scroll', 'Hazine', 'Çarpının altını kaz', { r: 12, c: ['#4a1410', '#ff8a7a'], big: 1 }); for (const q of G.gez || []) if (q.on && q.r.root.visible) add('npc', q.x, q.z, 'shield', q.name, q.grp > 0 ? 'Seninle birlikte' : 'Gezgin savaşçı', { r: 10 }); for (const u of G.odaL || []) if (u.var && u.yer === (V ? 1 : 0)) add('npc', u.x, u.z, 'shield', u.ad, `Oda arkadaşın, seviye ${u.lvl}`, { r: 13, c: ['#12402a', '#8dffa8'], big: 1, hot: 1 });
  // Yürüyen bütün görevler haritada: ötekilerin yeri, izlenen görevin bütün noktaları
  const iz = QS.tracked(); for (const a of QS.active()) {
    const { q, s } = a, izl = q === iz?.q, h = izl ? null : hedef(a); if (h) L.push({ t: 'hedef', x: h[0], z: h[1], ic: 'quest', n: q.name, sub: QS.goalText(a), r: 12, c: ['#2a2412', '#e0c890'], big: 1 }); if (s.ok || !!q.kita !== !!V) continue;
    if (izl && !q.ayna && !q.ses) for (const [x, z] of QS.noktalar(q)) L.push({ t: 'hedef', x, z, ic: 'quest', n: q.label || q.name, sub: q.name, r: 7, c: ['#5a3a08', '#ffd35c'], lo: 1 });
  }
  const t = target(); if (t) L.push({ t: 'hedef', x: t[0], z: t[1], ic: 'quest', n: 'Görev hedefin', sub: ((q) => (q ? QS.goalText(q) : 'İzlediğin görev'))(QS.tracked()), r: 14, c: ['#5a3a08', '#ffd35c'], big: 1, hot: 1 });
  return L;
}

// ---------- Çizim ----------
const X = (x) => (x - view.x) * view.k + w / 2, Y = (z) => (z - view.z) * view.k + h / 2, kMin = () => min(w, h) / 480, kMax = 9;
function clamp() { view.k = max(kMin(), min(kMax, view.k)); const rx = w / 2 / view.k, rz = h / 2 / view.k, c = (v, r) => (r >= HALF ? 0 : max(-HALF + r, min(HALF - r, v))); view.x = c(view.x, rx); view.z = c(view.z, rz); }
const text = (t, x, y, f, c, lw = 3.4) => { cx.font = f; cx.lineWidth = lw; cx.strokeStyle = 'rgba(8,13,20,.86)'; cx.strokeText(t, x, y); cx.fillStyle = c; cx.fillText(t, x, y); };
function badge(p, x, y, sel) {
  const [bg, fg] = p.c || TYPE[p.t], r = p.r * (sel ? 1.25 : 1); cx.globalAlpha = p.off ? 0.72 : 1; cx.beginPath(); cx.arc(x, y + 1.5, r + 1.5, 0, 7); cx.fillStyle = 'rgba(4,8,14,.55)'; cx.fill(); cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fillStyle = p.off ? '#39444f' : bg; cx.fill(); cx.lineWidth = sel ? 2.4 : 1.6; cx.strokeStyle = sel ? '#fff' : p.off ? '#8797a6' : fg; cx.stroke();
  const s = r * 1.32 / 512; cx.save(); cx.translate(x - 256 * s, y - 256 * s); cx.scale(s, s); cx.fillStyle = p.off ? '#9fb0bf' : fg; for (const q of glyph(p.ic)) cx.fill(q); cx.restore(); cx.globalAlpha = 1; if (p.mark) text(p.mark[0], x + r * 0.8, y - r * 0.55, '700 19px Grenze,serif', p.mark[1], 4);
}
function draw() {
  raf = 0; if (!cv?.isConnected) return; const k = view.k, P = G.P, F = '"Fira Sans Condensed",sans-serif'; cx.setTransform(dp, 0, 0, dp, 0, 0); cx.fillStyle = '#162430'; cx.fillRect(0, 0, w, h);
  { const img = big && k * dp > 1.7 ? big : small || map, n = img.width, u = n / 480, x0 = max(-HALF, view.x - w / 2 / k), z0 = max(-HALF, view.z - h / 2 / k), x1 = min(HALF, view.x + w / 2 / k), z1 = min(HALF, view.z + h / 2 / k); cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high'; cx.drawImage(img, (x0 + HALF) * u, (z0 + HALF) * u, (x1 - x0) * u, (z1 - z0) * u, X(x0), Y(z0), (x1 - x0) * k, (z1 - z0) * k); }
  cx.textAlign = 'center'; cx.lineJoin = cx.lineCap = 'round';
  // Yürüyüş yolu
  if (path) { cx.beginPath(); path.forEach(([a, b], i) => (i ? cx.lineTo(X(a), Y(b)) : cx.moveTo(X(a), Y(b)))); cx.strokeStyle = 'rgba(6,20,30,.7)'; cx.lineWidth = 6; cx.setLineDash([]); cx.stroke(); cx.strokeStyle = '#8ff0ff'; cx.lineWidth = 3; cx.setLineDash([9, 8]); cx.stroke(); cx.setLineDash([]); }
  // Simgeler: üst üste binenlerin sonradan geleni gizlenir, önemliler önce yerleşir
  const seat = [], T = []; for (const p of [...pts].reverse()) { if (k < (p.lo || 0) && p !== view.sel) continue; const x = X(p.x), y = Y(p.z); if (x < -30 || x > w + 30 || y < -30 || y > h + 30) continue; if (p !== view.sel && seat.some(([a, b, r]) => hypot(a - x, b - y) < (r + p.r) * 0.82)) { p.seen = 0; continue; } p.seen = 1; seat.push([x, y, p.r]); T.push([p, x, y]); }
  T.reverse(); for (const [p, x, y] of T) badge(p, x, y, p === view.sel);
  // Yazılar: simgelere ve birbirine değmeyen ilk yere konur, yer yoksa yazılmaz. Önce bölgeler, sonra önemliler
  const R = T.map(([p, x, y]) => [x - p.r, y - p.r, x + p.r, y + p.r]), hits = (r) => R.some((q) => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]); R.push([X(P.x) - 14, Y(P.z) - 14, X(P.x) + 14, Y(P.z) + 14]);
  const za = max(0, min(1, (5.4 - k) / 1.4)); if (za > 0) {
    const fs = max(13, min(24, 9 + k * 5.5)), f = `700 ${fs}px Grenze,serif`; cx.globalAlpha = za; cx.letterSpacing = '0.8px';
    for (const z of D.ZONES) {
      if (!z.r || z.id === 'yarik' || z.id === 'bulut') continue; const x = X(z.x), y0 = Y(z.z); if (x < -120 || x > w + 120 || y0 < -60 || y0 > h + 60) continue; const L = k < 1.05 ? z.name.split(' ') : [z.name], m = z.lvl.match(/\d+/), lv = m && k > 0.8, H1 = L.length * fs * 0.92 + (lv ? 15 : 0); cx.font = f; const tw = max(...L.map((t) => cx.measureText(t).width)) + 6;
      const D1 = max(18, z.r * k * 0.2), at = [[0, 0], [0, -D1], [0, D1], [0, -2 * D1], [0, 2 * D1], [-D1 * 1.6, 0], [D1 * 1.6, 0]].map(([a, b]) => [x + a, y0 + b]).find(([a, b]) => !hits([a - tw / 2, b - fs * 0.8, a + tw / 2, b - fs * 0.8 + H1])) || (k < 1.05 ? [x, y0] : null); if (!at) continue; const [a, y] = at; R.push([a - tw / 2, y - fs * 0.8, a + tw / 2, y - fs * 0.8 + H1]);
      L.forEach((t, i) => text(t, a, y + i * fs * 0.92, f, '#ffeec6', 4.2)); if (lv) { cx.letterSpacing = '0px'; text(`Seviye ${z.lvl}`, a, y + (L.length - 1) * fs * 0.92 + 16, `600 13px ${F}`, G.S.lvl >= +m[0] - 1 ? '#ffd27a' : '#ff9a86', 3.4); cx.letterSpacing = '0.8px'; }
    } cx.letterSpacing = '0px'; cx.globalAlpha = 1;
  }
  for (const [p, x, y] of [...T].reverse()) {
    if (p === view.sel || k <= (p.big ? 1.9 : 3.1)) continue; cx.font = `600 13px ${F}`; const tw = cx.measureText(p.n).width, mob = p.t === 'mob', H1 = mob ? 28 : 14, at = [[x, y + p.r + 14], [x, y - p.r - (mob ? 20 : 6)], [x + p.r + tw / 2 + 5, y + 4], [x - p.r - tw / 2 - 5, y + 4]].find(([a, b]) => !hits([a - tw / 2, b - 11, a + tw / 2, b - 11 + H1])); if (!at) continue;
    const [a, b] = at; R.push([a - tw / 2, b - 11, a + tw / 2, b - 11 + H1]); text(p.n, a, b, `600 13px ${F}`, p.off ? '#b7c3cd' : '#fff6e0'); if (mob) text(p.sub, a, b + 14, `500 12px ${F}`, p.hot ? '#a8f0b0' : '#ffc79a', 3);
  }
  if (G.mark) { const x = X(G.mark[0]), y = Y(G.mark[1]); cx.strokeStyle = '#08121c'; cx.lineWidth = 2.6; cx.fillStyle = '#6fe6ff'; cx.beginPath(); cx.moveTo(x, y); cx.bezierCurveTo(x - 3, y - 12, x - 12, y - 14, x - 12, y - 24); cx.arc(x, y - 24, 12, PI, 0); cx.bezierCurveTo(x + 12, y - 14, x + 3, y - 12, x, y); cx.stroke(); cx.fill(); cx.beginPath(); cx.arc(x, y - 24, 4.6, 0, 7); cx.fillStyle = '#08324a'; cx.fill(); }
  // Oyuncu: baktığı yönü gösteren ok ve ışık konisi
  { const x = X(P.x), y = Y(P.z); cx.save(); cx.translate(x, y); cx.rotate(PI - P.dir); const g = cx.createRadialGradient(0, 0, 4, 0, 0, 44); g.addColorStop(0, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = g; cx.beginPath(); cx.moveTo(0, 0); cx.arc(0, 0, 44, -PI / 2 - 0.5, -PI / 2 + 0.5); cx.fill(); cx.beginPath(); cx.arc(0, 0, 13, 0, 7); cx.fillStyle = 'rgba(12,58,92,.85)'; cx.fill(); cx.lineWidth = 2; cx.strokeStyle = '#fff'; cx.stroke(); cx.fillStyle = '#fff'; cx.beginPath(); cx.moveTo(0, -9); cx.lineTo(6.5, 6.5); cx.lineTo(0, 3.4); cx.lineTo(-6.5, 6.5); cx.closePath(); cx.fill(); cx.restore(); }
  // Ölçek çubuğu
  { const s = [10, 20, 50, 100, 200].find((q) => q * k > 52) || 200, a = 14, b = h - 14; cx.strokeStyle = 'rgba(8,13,20,.8)'; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(a, b); cx.lineTo(a + s * k, b); cx.stroke(); cx.strokeStyle = '#fff3d6'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(a, b - 5); cx.lineTo(a, b); cx.lineTo(a + s * k, b); cx.lineTo(a + s * k, b - 5); cx.stroke(); cx.textAlign = 'left'; text(`${s} m`, a, b - 9, `600 12px ${F}`, '#fff3d6', 3); }
}
export const paint = () => { raf ||= requestAnimationFrame(draw); };

// ---------- Dokunma ----------
function hit(px, py) { let b = null, bd = 26; for (const p of pts) { if (!p.seen && p !== view.sel) continue; const d = hypot(X(p.x) - px, Y(p.z) - py) - (p.big ? 4 : 0); if (d < bd) { bd = d; b = p; } } return b; }
function tap(px, py) {
  if (G.run) return UI.toast('Yarıkta harita kapalı'); const s = hit(px, py), x = s ? s.x : (px - w / 2) / view.k + view.x, z = s ? s.z : (py - h / 2) / view.k + view.z; if (Math.abs(x) > HALF || Math.abs(z) > HALF) return;
  const p = walkTo(x, z, G.P.x, G.P.z); view.sel = s; if (!p) { if (!s) { play('no'); return UI.toast('Oraya yürüyerek gidilemiyor'); } G.mark = null; path = null; } else { G.mark = [...p, s?.n || zoneAt(...p).name]; way(); } play('ui'); redraw();
}
function way() { path = null; if (G.mark && !G.run) { const L = trace(G.mark[0], G.mark[1], G.P.x, G.P.z); if (L?.length > 1) path = L; } }
export function zoom(f, px = w / 2, py = h / 2) { const a = (px - w / 2) / view.k + view.x, b = (py - h / 2) / view.k + view.z; view.k = max(kMin(), min(kMax, view.k * f)); view.x = a - (px - w / 2) / view.k; view.z = b - (py - h / 2) / view.k; clamp(); paint(); }
export function locate() { view.x = G.P.x; view.z = G.P.z; view.k = max(view.k, 2.6); clamp(); paint(); }
export function see(x, z) { view.x = x; view.z = z; view.k = max(view.k, 2.6); clamp(); paint(); }
function touch() {
  const F = new Map(); let moved = 0, d0 = 0, lastT = 0, fling = 0; const at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.onpointerdown = (e) => { cv.setPointerCapture?.(e.pointerId); F.set(e.pointerId, at(e)); cancelAnimationFrame(fling); vx = vz = 0; if (F.size === 1) moved = 0; else { moved = 99; const [a, b] = [...F.values()]; d0 = hypot(a[0] - b[0], a[1] - b[1]); } };
  cv.onpointermove = (e) => {
    const p = F.get(e.pointerId); if (!p) return; const q = at(e); if (F.size === 1) { const dx = q[0] - p[0], dy = q[1] - p[1]; moved += hypot(dx, dy); if (moved > 7) { view.x -= dx / view.k; view.z -= dy / view.k; vx = vx * 0.6 + dx * 0.4; vz = vz * 0.6 + dy * 0.4; clamp(); paint(); } F.set(e.pointerId, q); }
    else { const o = [...F].find(([i]) => i !== e.pointerId)[1], m0 = [(p[0] + o[0]) / 2, (p[1] + o[1]) / 2], m = [(q[0] + o[0]) / 2, (q[1] + o[1]) / 2], d = hypot(q[0] - o[0], q[1] - o[1]); view.x -= (m[0] - m0[0]) / view.k; view.z -= (m[1] - m0[1]) / view.k; if (d0 > 10 && d > 10) zoom(d / d0, ...m); d0 = d; F.set(e.pointerId, q); clamp(); paint(); }
  };
  const up = (e) => { const p = F.get(e.pointerId); if (!p) return; F.delete(e.pointerId); if (e.type === 'pointercancel') return; if (moved <= 7) { const t = e.timeStamp; if (t - lastT < 280) { lastT = 0; return zoom(1.8, ...p); } lastT = t; return tap(...p); } if (!F.size && hypot(vx, vz) > 2) { const run = () => { vx *= 0.92; vz *= 0.92; view.x -= vx / view.k; view.z -= vz / view.k; clamp(); paint(); if (hypot(vx, vz) > 0.4) fling = requestAnimationFrame(run); }; run(); } };
  cv.onpointerup = up; cv.onpointercancel = up; cv.onwheel = (e) => { e.preventDefault(); zoom(e.deltaY > 0 ? 0.86 : 1.16, ...at(e)); };
}

// ---------- Pencereye bağlama ----------
export const filters = () => Object.entries(TYPE).map(([k, [, c, n, i]]) => `<button data-harf="${k}" class="${on(k) ? 'on' : ''}" aria-pressed="${on(k)}" style="--c:${c}">${icon(i)}<span>${n}</span></button>`).join('');
export const toggle = (k) => { settings.harF = { ...settings.harF, [k]: on(k) ? 0 : 1 }; };
export function info() {
  const s = view.sel, m = G.mark; if (!s && !m) return ''; const x = s ? s.x : m[0], z = s ? s.z : m[1], d = round(hypot(x - G.P.x, z - G.P.z));
  return `<div id="hbil"><div><b>${s ? s.n : m[2]}</b><small>${s ? `${s.sub}. ` : ''}${d} m uzakta</small></div>${s?.go != null && !s.off ? `<button class="go" data-go="${s.go}">Yolculuk et</button>` : ''}${m ? '<button class="go" data-do="mgo">Yürü</button>' : ''}<button data-do="mdel" aria-label="İşareti kaldır">✕</button></div>`;
}
export const clear = () => { view.sel = null; path = null; };
export function open() { clear(); view.x = G.P.x; view.z = G.P.z; view.k = 0; }
export function mount(re) {
  redraw = re; cv = $('bigmap'); const r = $('wmap').getBoundingClientRect(); w = round(r.width); h = round(r.height); dp = min(3, max(1.5, window.devicePixelRatio || 1)); if (w * h * dp * dp > 5e6) dp = 2; cv.width = round(w * dp); cv.height = round(h * dp); cx = cv.getContext('2d', { alpha: false });
  if (!view.k) view.k = max(kMin(), min(w, h) / 150); clamp(); pts = collect(); if (view.sel) view.sel = pts.find((p) => p.n === view.sel.n && hypot(p.x - view.sel.x, p.z - view.sel.z) < 6) || null; if (G.mark && !path) way(); if (!G.mark) path = null; touch(); mini(); if (!big) load('harita').then((i) => { big = i; paint(); }); draw();
}
// Pencere kapanınca büyük görüntünün belleği boşalır
export function shut() { big = null; cv = null; }
