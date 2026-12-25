// Köyün ve göl kıyısının hayvanları: tavuklar yemlenir, keçiler otlar, ördekler yüzer. Çevredeki kuş ve böcekler de (hayvan.js) modellerini buradan alır.
// Dosyaları oyun açıldıktan sonra arkada iner; inmeden kimse beklemez, hayvanlar hazır olunca ortaya çıkar.
import { V } from './yer.js';
import { G } from './game.js';
import { H, collide, blocked } from './world.js';
import { loadCanli } from './canli.js';
import { M as MODEL } from './model.js';
import { makeNpc } from './mobs.js';
import { initRig } from './models.js';
import { ekranda } from './suru.js';
import * as D from './data.js';
import * as A from './audio.js';

const { sin, cos, PI, min, max, hypot, atan2, random } = Math, rnd = (a, b) => a + random() * (b - a), angD = (a, b) => atan2(sin(a - b), cos(a - b));
export const KUCUK = ['tavuk', 'tavukb', 'horoz', 'serce', 'kel1', 'kel4', 'ari', 'keci', 'tavsan', 'kel2', 'kel3', 'kel5', 'yusuf', 'koyun', 'inek', 'kaz', 'ordek', 'ordekd'];
// Ekrandaki küçük canlılar: aynı türden olanlar tek çizimde toplanır (suru.js)
export const EKRAN = [];
let scene, SR = [], iniyor = null, kuruldu = false;
export const hazir = (k) => !!MODEL[k]?.canli;
export function yap(k, sc = 1) { const r = initRig(makeNpc(k)); r.root.scale.setScalar(sc); r.canli.sc = sc; r.sc = sc; r.root.visible = false; scene.add(r.root); return { rig: r, k, on: false }; }
// Oyun başlayınca çağrılır: dosyalar sırayla, araları açık iner
export const indir = () => (iniyor ??= (async () => { for (const k of KUCUK) { if (MODEL[k]) continue; try { await loadCanli(k); } catch { iniyor = null; return; } await new Promise((r) => setTimeout(r, 120)); } })());
export function goster(q, on, uzak) { const r = q.rig; r.far = uzak; if (q.on === on) return; q.on = r.root.visible = on; const i = EKRAN.indexOf(q); if (on && i < 0) EKRAN.push(q); else if (!on && i >= 0) EKRAN.splice(i, 1); }

// [tür, x, z, gezdiği yarıçap, adet, y: suda yüzer]. Sürüler köyün boş köşelerinde ve gölde durur
const [sx, sz] = [24.5, -1.5], YER = V
  ? [['tavuk', -9.5, 10, 2.4, 3], ['tavukb', -9.5, 10, 2.4, 1], ['horoz', -9.5, 10, 2, 1], ['tavukb', 18.8, 1, 2.2, 2], ['tavuk', 18.8, 1, 2.2, 1], ['keci', 20.5, 21, 3.4, 3], ['kaz', -17, 13, 2.6, 3]]
  : [['tavuk', -9.5, 10, 2.4, 3], ['tavukb', -9.5, 10, 2.4, 1], ['horoz', -9.5, 10, 2, 1], ['tavukb', 18.8, 1, 2.2, 2], ['tavuk', 18.8, 1, 2.2, 1], ['keci', sx - 4, sz + 8, 2.8, 2], ['koyun', -13, 23, 3.8, 4], ['inek', -21, 19, 3, 1], ['ordek', D.LAKE[0] + D.LAKE[2] - 5.5, D.LAKE[1] + 1, 3.2, 2, 1], ['ordekd', D.LAKE[0] + D.LAKE[2] - 5.5, D.LAKE[1] + 1, 3.2, 3, 1], ['kaz', D.LAKE[0] + D.LAKE[2] + 3.4, D.LAKE[1] - 5, 2.4, 3]];
// yürüme ve kaçma hızı, ürktüğü uzaklık, iriliği, sesi
const HUY = { tavuk: [0.5, 3.1, 2.1, 0.2, 'hen'], horoz: [0.55, 3.1, 1.6, 0.22, 'hen'], keci: [0.7, 4, 1.5, 0.45], koyun: [0.66, 3.6, 1.7, 0.5], inek: [0.72, 0, 0, 0.95], kaz: [0.55, 2.4, 1.8, 0.3], ordek: [0.4, 1.3, 3, 0.2] }; HUY.tavukb = HUY.tavuk; HUY.ordekd = HUY.ordek;
export function init(sc) { scene = sc; }
function kur() {
  kuruldu = true; for (const [k, x, z, R, n, yuz] of YER) for (let i = 0; i < n; i++) { let p = [x, z]; for (let j = 0; j < 12; j++) { const a = rnd(0, 6.28), d = R * Math.sqrt(random()); p = [x + sin(a) * d, z + cos(a) * d]; if (yuz || (!blocked(...p, HUY[k][3]) && !SR.some((q) => hypot(q.x - p[0], q.z - p[1]) < HUY[k][3] + q.r))) break; } SR.push({ ...yap(k, rnd(0.94, 1.07)), x: p[0], z: p[1], hx: x, hz: z, R, d: rnd(0, 6.28), g: 0, st: 0, t: rnd(0, 4), v: 0, r: HUY[k][3], yuz, ad: '', faz: rnd(0, 6) }); }
}
export function update(dt) {
  if (!kuruldu) { if (YER.every((q) => hazir(q[0]))) kur(); else return; }
  const P = G.P, bos = G.mode !== 'title';
  for (const h of SR) {
    const cx = h.x - G.cx, cz = h.z - G.cz, on = !G.run && Math.abs(cx) < 30 && Math.abs(cz) < 30, [vy, vk, ur, rr, ses] = HUY[h.k]; goster(h, on, hypot(cx, cz) > 13); if (!on) continue;
    const d = hypot(P.x - h.x, P.z - h.z), c = h.rig.canli; h.t -= dt;
    if (bos && vk && d < ur * (P.at ? 1.6 : 1) && h.st !== 2) { h.st = 2; h.t = rnd(0.8, 1.6); h.g = atan2(h.x - P.x, h.z - P.z) + rnd(-0.5, 0.5); h.ad = ''; if (ses) { if (random() < 0.3) A.play(ses, h.x, h.z); G.fx.spark(h.x, 0.35, h.z, '#f4ece0', 3, 0.8, 0.07, 1.2, 0.8, 1.2); } }
    if (h.t <= 0) { const uz = hypot(h.x - h.hx, h.z - h.hz) > h.R; h.st = uz || random() < 0.42 ? 1 : 0; if (h.st) { h.t = rnd(1.2, 3.4); h.g = uz ? atan2(h.hx - h.x, h.hz - h.z) : h.d + rnd(-1.6, 1.6); h.ad = ''; } else { const q = random(); h.ad = h.yuz ? '' : c.var('yem') && q < 0.62 ? 'yem' : c.var('es') && q < 0.76 ? 'es' : c.var('kanat') && q > 0.93 ? 'kanat' : ''; h.t = h.ad === 'kanat' || h.ad === 'es' ? c.sn(h.ad) * 2 : rnd(2.4, 6); } }
    const hd = h.st === 2 ? vk : h.st ? vy : 0; h.v += (hd - h.v) * min(1, dt * (h.st === 2 ? 9 : 3)); if (h.st) h.d += angD(h.g + (h.st === 2 ? sin(h.t * 9) * 0.5 : 0), h.d) * min(1, dt * (h.st === 2 ? 9 : rr > 0.4 ? 1.6 : 4));
    if (h.v > 0.03) { const o = { x: h.x + sin(h.d) * h.v * dt, z: h.z + cos(h.d) * h.v * dt }, x0 = h.x, z0 = h.z; if (h.yuz) { if (hypot(o.x - h.hx, o.z - h.hz) > h.R + 1.5) h.g = atan2(h.hx - h.x, h.hz - h.z); } else collide(o, rr); for (const q of SR) if (q !== h && q.on) { const ax = o.x - q.x, az = o.z - q.z, l = hypot(ax, az), m = rr + q.r; if (l < m && l > 1e-3) { o.x += ax / l * (m - l) * 0.3; o.z += az / l * (m - l) * 0.3; } } h.x = o.x; h.z = o.z; if (hypot(h.x - x0, h.z - z0) < h.v * dt * 0.3) h.g += dt * 4; }
    const r = h.rig.root; r.position.set(h.x, h.yuz ? D_SU + sin(G.time * 1.3 + h.faz) * 0.012 : H(h.x, h.z), h.z); r.rotation.y = h.d;
    h.bk = min(0.5, (h.bk || 0) + dt); if ((d < 22 || (h.kr = !h.kr)) && ekranda(r.position)) { c.koylu(h.bk, { v: h.yuz ? 0 : h.v, klip: h.v > 0.12 ? '' : h.ad, bak: bos && !h.ad && d < 4 ? max(-0.9, min(0.9, angD(atan2(P.x - h.x, P.z - h.z), h.d))) : 0 }); h.bk = 0; }
  }
}
const D_SU = -0.6; // su yüzünün biraz altı: gövde suya oturur
// Oyuncu iri hayvanların içinden geçmez
export function push(p) { for (const h of SR) if (h.on && h.r > 0.4) { const dx = p.x - h.x, dz = p.z - h.z, q = hypot(dx, dz), m = h.r + 0.25; if (q < m && q > 1e-3) { p.x = h.x + dx / q * m; p.z = h.z + dz / q * m; } } }
export const state = () => SR;
