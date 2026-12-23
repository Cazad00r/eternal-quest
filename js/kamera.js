// Serbest kamera: savaşçıyı arkasından, ufku görerek izler. Boş alanda parmak sürükleyince döner, yürürken yavaşça arkaya geçer.
import { I, turn } from './input.js';
import { gok } from './foto.js';

const { sin, cos, min, max, abs, hypot, PI } = Math, wrap = (a) => a - 2 * PI * Math.round(a / (2 * PI)), clamp = (v, a, b) => max(a, min(b, v));
export const K = { yaw: 0, pit: 0.27, ty: 0, tp: 0.27, hold: 0, x: 0, y: 0, z: 0, set: false };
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
export function lens(cam, fog) { cam.fov = 50; cam.near = 0.3; cam.far = 52; fog.near = 17; fog.far = 46; }
export function place(cam, dt, H, o) {
  const dx = P.x - K.x, dz = P.z - K.z, d = hypot(dx, dz); if (!K.set || d > 8) { K.set = true; K.ty = K.yaw = P.dir + PI; K.x = P.x; K.z = P.z; K.y = P.y; } else {
    // Yürüyüş yönüne doğru yumuşak dönüş: savaşta, elle çevirdikten hemen sonra ve kameraya doğru yürürken beklemede kalır
    const sp = d / max(dt, 1e-3), a = wrap(P.dir + PI - K.ty); K.hold = max(0, K.hold - dt); if (sp > 1.2 && !K.hold && !G.foe && abs(a) < 2.5) K.ty += clamp(sin(a) * 1.1, -1, 1) * dt * (G.auto ? 1.5 : 0.8);
    const k = 1 - Math.exp(-14 * dt); K.x += dx * k; K.z += dz * k; K.y += (P.y - K.y) * (1 - Math.exp(-7 * dt));
  }
  const k = 1 - Math.exp(-13 * dt); K.yaw += (K.ty - K.yaw) * k; K.pit += (K.tp - K.pit) * k; K.d = (K.d || 7) + ((o.d + (G.big ? 2.2 : 0)) - (K.d || 7)) * (1 - Math.exp(-3 * dt)); I.yaw = G.tame ? 0 : K.yaw;
  const y = K.y + 1.45 + (P.lift || 0) * 0.7, h = cos(K.pit) * K.d, x = K.x + sin(K.yaw) * h, z = K.z + cos(K.yaw) * h, cy = max(y + sin(K.pit) * K.d, H(x, z) + 0.5);
  cam.position.set(x + o.x, cy + o.y, z + o.z); cam.lookAt(K.x + o.x, y + o.y, K.z + o.z); gok(cam, true);
}
// Çizilecek alanın merkezi kameranın baktığı yöne kaydırılır
export const fwd = (m) => [K.x - sin(K.yaw) * m, K.z - cos(K.yaw) * m];
export const seen = (x, z, r = 0) => { const a = x - K.x, b = z - K.z, f = -(a * sin(K.yaw) + b * cos(K.yaw)), s = abs(a * cos(K.yaw) - b * sin(K.yaw)); return f > -K.d - 1 - r && f < 40 && s < (f + K.d) * 1.15 + 3 + r; };
export function off() { K.set = false; I.yaw = 0; turn(); gok(null, false); }
