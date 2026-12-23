// Sanal joystick, çoklu dokunma düğmeleri ve klavye.
import * as TU from './tus.js';
export const I = { x: 0, z: 0, jx: 0, jz: 0, yaw: 0, held: {}, mouse: false, mx: 0, my: 0 };
const KEYS = { j: 'atk', k: 'heavy', ' ': 'dodge', l: 'block', shift: 'block', 1: 'bash', 2: 'spin', 3: 'ult', q: 'potion', e: 'use', r: 'mount', f: 'haste', t: 'isin' };
const MOVE = { w: [0, -1], a: [-1, 0], s: [0, 1], d: [1, 0], arrowup: [0, -1], arrowleft: [-1, 0], arrowdown: [0, 1], arrowright: [1, 0] };

// Çubuk yönü kameranın bakışına göre dünya yönüne çevrilir
export const turn = () => { const c = Math.cos(I.yaw), s = Math.sin(I.yaw); I.x = I.jx * c + I.jz * s; I.z = I.jz * c - I.jx * s; };
const out = (x, z) => { I.jx = x; I.jz = z; turn(); };
export function initInput(onPress) {
  const zone = document.getElementById('joyzone'), joy = document.getElementById('joy'), knob = document.getElementById('knob');
  let id = null, ox = 0, oy = 0, k0 = 1; const keys = new Set();
  const setKnob = (x, y) => { knob.style.transform = `translate(${x}px,${y}px)`; };
  const move = (e) => {
    const R = joy.getBoundingClientRect().width * 0.42; let dx = e.clientX - ox, dy = e.clientY - oy; const l = Math.hypot(dx, dy);
    if (l > R) { dx *= R / l; dy *= R / l; }
    setKnob(dx / k0, dy / k0);
    const k = Math.min(1, l / R); if (k < 0.16) return out(0, 0);
    out(dx / R, dy / R);
  };
  const stop = () => { id = null; out(0, 0); setKnob(0, 0); joy.style.left = joy.style.top = joy.style.bottom = joy.style.translate = ''; joy.classList.remove('on'); };
  zone.addEventListener('pointerdown', (e) => {
    if (id !== null) return; id = e.pointerId; e.preventDefault();
    try { zone.setPointerCapture(id); } catch {}
    const z = zone.getBoundingClientRect(), w = joy.offsetWidth / 2; k0 = joy.getBoundingClientRect().width / 2 / w || 1; const s = w * k0;
    ox = Math.min(innerWidth - s, Math.max(z.left + s, e.clientX)); oy = Math.min(z.bottom - s, e.clientY);
    joy.style.left = ox - w + 'px'; joy.style.top = oy - w + 'px'; joy.style.bottom = 'auto'; joy.style.translate = 'none'; joy.classList.add('on'); move(e);
  });
  zone.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) zone.addEventListener(t, (e) => { if (e.pointerId === id) stop(); });

  const basla = (b) => { const a = b.dataset.act; I.held[a] = true; TU.bas(b); onPress(a); }, bitir = (b) => { I.held[b.dataset.act] = false; TU.birak(b); }; TU.init(basla, bitir);
  for (const b of document.querySelectorAll('[data-act]')) {
    b.addEventListener('pointerdown', (e) => { if (e.target.className !== 'tik') { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} } basla(b); });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => bitir(b));
  }
  const sync = () => { let x = 0, z = 0; for (const k of keys) { x += MOVE[k][0]; z += MOVE[k][1]; } const l = Math.hypot(x, z) || 1; out(x / l, z / l); };
  addEventListener('keydown', (e) => {
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (MOVE[k]) { keys.add(k); sync(); desk(true); e.preventDefault(); } else if (KEYS[k]) { if (e.target.tagName === 'BUTTON' && k === ' ' && !e.target.dataset.act) return; e.preventDefault(); if (!e.repeat) { I.held[KEYS[k]] = true; I.mouse = false; desk(true); onPress(KEYS[k]); } }
  });
  addEventListener('keyup', (e) => { const k = e.key.toLowerCase(); if (keys.delete(k)) sync(); if (KEYS[k]) I.held[KEYS[k]] = false; });
  // Fare: sol tuş vurur, sağ tuş ağır vurur, yön imleçtir. Dokunma olunca telefon düzenine döner
  const desk = (on) => document.body.classList.toggle('desk', on), MB = { 0: 'atk', 2: 'heavy' }; let mine = {};
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) desk(true);
  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') { I.mouse = false; return desk(false); } desk(true); I.mx = e.clientX; I.my = e.clientY;
    if (!MB[e.button] || e.target.closest('button,#panel,#dialog,.ovl,#start')) return; I.mouse = true; I.held[MB[e.button]] = mine[e.button] = true; onPress(MB[e.button]);
  });
  addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { I.mx = e.clientX; I.my = e.clientY; } });
  // İkinci fare tuşu yeni pointerdown üretmez
  addEventListener('mousedown', (e) => { if (mine[e.button] || !MB[e.button] || !document.body.classList.contains('desk') || e.target.closest('button,#panel,#dialog,.ovl,#start')) return; I.mouse = true; I.held[MB[e.button]] = mine[e.button] = true; onPress(MB[e.button]); });
  addEventListener('mouseup', (e) => { if (mine[e.button]) { mine[e.button] = false; I.held[MB[e.button]] = false; } });
  addEventListener('blur', () => { mine = {}; keys.clear(); I.held = {}; stop(); });
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('gesturestart', (e) => e.preventDefault());
}
