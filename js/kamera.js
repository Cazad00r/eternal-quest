// Serbest kamera: savaşçıyı arkasından, ufku görerek izler. Boş alanda parmak sürükleyince döner, yürürken yavaşça arkaya geçer.
import { I, turn } from './input.js';
import { gok } from './foto.js';
import { sight } from './world.js';

const { sin, cos, min, max, abs, hypot, PI } = Math, wrap = (a) => a - 2 * PI * Math.round(a / (2 * PI)), clamp = (v, a, b) => max(a, min(b, v));
export const K = { yaw: 0, pit: 0.27, ty: 0, tp: 0.27, hold: 0, up: 0, cb: 0, fx: 0, fz: 0, c: [0, 0], x: 0, y: 0, z: 0, set: false };
let G, S, P;
export const on = () => !!S?.kam && G.mode === 'play' && !G.foto;
export function init(g, settings, p, canvas) {
  G = g; S = settings; P = p; const pts = new Map();
  const mv = (dx, dy) => { K.ty -= dx * 0.0062; K.tp = clamp(K.tp + dy * 0.0042, 0.06, 1.25); K.hold = 2.2; };
  canvas.addEventListener('pointerdown', (e) => { if (!on() || (e.pointerType === 'mouse' && e.button !== 1)) return; if (e.pointerType === 'mouse') e.preventDefault(); pts.set(e.pointerId, [e.clientX, e.clientY]); try { canvas.setPointerCapture(e.pointerId); } catch {} });
  canvas.addEventListener('pointermove', (e) => { const q = pts.get(e.pointerId); if (!q) return; if (pts.size === 1 && on() && !G.paused) mv(e.clientX - q[0], e.clientY - q[1]); q[0] = e.clientX; q[1] = e.clientY; });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(t, (e) => pts.delete(e.pointerId));
}
// Görüş alanı ve sis. Klasik kamerada dokunulmaz.
let far = 1; export function lens(cam, fog, k = 1) { far = k; cam.fov = 50; cam.near = 0.3; cam.far = 52 * k; fog.near = 17 * k; fog.far = 46 * k; }
export function place(cam, dt, H, o) {
  const dx = P.x - K.x, dz = P.z - K.z, d = hypot(dx, dz); if (!K.set || d > 8) { K.set = true; K.ty = K.yaw = P.dir + PI; K.x = P.x; K.z = P.z; K.y = P.y; } else {
    // Yürüyüş yönüne doğru yumuşak dönüş: savaşta, elle çevirdikten hemen sonra ve elle kameraya doğru yürürken beklemede kalır
    const sp = d / max(dt, 1e-3), a = wrap(P.dir + PI - K.ty); K.hold = max(0, K.hold - dt); if (sp > 1.2 && !K.hold && !G.foe && (G.auto || abs(a) < 2.5)) K.ty += (G.auto ? clamp(a, -1, 1) * 1.5 : clamp(sin(a) * 1.1, -1, 1) * 0.8) * dt;
    const k = 1 - Math.exp(-14 * dt); K.x += dx * k; K.z += dz * k; K.y += (P.y - K.y) * (1 - Math.exp(-7 * dt));
  }
  const k = 1 - Math.exp(-13 * dt); K.yaw += (K.ty - K.yaw) * k; K.pit += (K.tp - K.pit) * k; K.d = (K.d || 7) + ((o.d + K.cb * 0.9 + (G.big ? 2.2 : P.at?.s === 'on' ? 1.6 : 0)) - (K.d || 7)) * (1 - Math.exp(-3 * dt)); I.yaw = G.tame ? 0 : K.yaw;
  const fo = G.foe && G.foe.st !== 'dead' && hypot(G.foe.x - P.x, G.foe.z - P.z) < 9 ? G.foe : null; K.cb += ((fo ? 1 : 0) - K.cb) * (1 - Math.exp(-2.2 * dt)); { const q = 1 - Math.exp(-2.5 * dt); K.fx += ((fo ? clamp((fo.x - P.x) * 0.3, -1.3, 1.3) : 0) - K.fx) * q; K.fz += ((fo ? clamp((fo.z - P.z) * 0.3, -1.3, 1.3) : 0) - K.fz) * q; }
  const X0 = K.x + K.fx, Z0 = K.z + K.fz, y = K.y + 1.45 + (P.lift || 0) * 0.7, at = (p) => { const h = cos(p) * K.d; return [sin(K.yaw) * h, sin(p) * K.d, cos(K.yaw) * h]; }, free = (v) => sight(X0, y, Z0, X0 + v[0], y + v[1], Z0 + v[2]);
  // Arkada ev varsa kamera biraz yükselir; geri kalan duvarı gölgelendirici savaşçının çevresinde keser
  let up = 0; for (; up < 0.5; up += 0.1) if (free(at(min(1.3, K.pit + up))) > 0.97) break; if (up >= 0.5) up = 0.3;
  K.up += (up - K.up) * (1 - Math.exp(-(up > K.up ? 4 : 2) * dt)); const [sx, sy, sz] = at(min(1.3, K.pit + K.up + K.cb * max(0, 0.2 - K.pit * 0.12))); const x = X0 + sx, z = Z0 + sz, cy = max(y + sy, H(x, z) + 0.5);
  K.c = [x, z]; cam.position.set(x + o.x, cy + o.y, z + o.z); cam.lookAt(X0 + o.x, y + o.y, Z0 + o.z); gok(cam, true);
}
// Çizilecek alanın merkezi kameranın baktığı yöne kaydırılır
export const fwd = (m) => [K.x - sin(K.yaw) * m, K.z - cos(K.yaw) * m];
export const seen = (x, z, r = 0) => { const a = x - K.x, b = z - K.z, f = -(a * sin(K.yaw) + b * cos(K.yaw)), s = abs(a * cos(K.yaw) - b * sin(K.yaw)); return hypot(x - K.c[0], z - K.c[1]) > 2.4 && f > -K.d - 1 - r && f < 40 * far && s < (f + K.d) * 1.15 + 3 + r; };
export function reset() { K.set = false; K.fx = K.fz = K.cb = K.up = 0; K.pit = K.tp = 0.27; }
export function off() { K.set = false; I.yaw = 0; turn(); gok(null, false); }
// Bir kez sorulan seçim: dokunulan kamera arkada hemen görünür, Tamam ile kalır
let wait = 4;
export function update(dt, save) {
  if (S.kamN || wait <= 0 || G.tut || G.auto || G.run || G.ev || G.bk?.s || G.foe || (G.calm || 0) < 1.5 || (wait -= dt) > 0) return;
  const el = document.getElementById('kamsec'), B = [...el.querySelectorAll('[data-km]')], mark = () => B.forEach((b) => b.classList.toggle('on', !!+b.dataset.km === !!S.kam));
  G.paused = true; document.body.classList.add('sec'); el.hidden = false; mark(); for (const b of B) b.onclick = () => { S.kam = !!+b.dataset.km; K.set = false; mark(); };
  document.getElementById('kmok').onclick = () => { S.kamN = true; G.paused = false; el.hidden = true; document.body.classList.remove('sec'); save(); };
}
