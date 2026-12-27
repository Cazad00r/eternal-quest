// 14. ve 15. bölümün patronları. Stormwing dönen bir adada, Kraliçe Isolde fenerin tepesinde dövüşür; ikisi de üç perdelidir.
// huy.js bu türlerin adımını, hasar çarpanını ve toparlanmasını buradan çağırır. e.pz: boss çubuğunun altındaki yazı [metin, 0-1]
import * as T from '../vendor/three.module.min.js';
import * as A from './audio.js';
import * as BS from './boss.js';
import * as UI from './ui.js';
import { G, healBy, hurt, spawnMinion, stun, tehlike } from './game.js';
import { H, blocked, glowSprite } from './world.js';
import { ISLE } from './kita.js';

const { sin, cos, hypot, atan2, abs, min, max, random, PI } = Math, TAU = PI * 2, [IX, IZ] = ISLE;
const angD = (a, b) => { let d = (a - b) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; }, P = () => G.P;
/** Adanın dönüş hızı (açı/saniye); döndürmeyi gok.js yapar. isin: fener ışığının açısı ve gücü */
export const DON = { w: 0 };
const say = (e, k, t) => { const q = (G.S.seen ??= {}); if (q['p_' + k]) return; q['p_' + k] = 1; UI.toast(t, 5200); }; // ipucu bir kez söylenir
const nesne = (e, k, n, r, a0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * TAU; return spawnMinion(k, max(1, e.lvl), IX + cos(a) * r, IZ + sin(a) * r, { th: [], vy: 0, y: 0, dir: atan2(-cos(a), -sin(a)), aggro: 9 }); });
const diri = (L) => L.filter((q) => q.st !== 'dead');
const dagit = (L) => { for (const q of L || []) if (q.st !== 'dead') { q.st = 'dead'; q.t = 1; } };
const bagIz = (e, L, c, dt) => { for (const q of L) { q.aggro = 9; if (random() < dt * 24) { const u = random(); G.fx.spark(e.x + (q.x - e.x) * u, 1.6 - u * 0.5, e.z + (q.z - e.z) * u, c, 1, 0.1, 0.17, 0.2, 0.35, 0); } } };

// ---------- Stormwing ----------
// 1. perde rüzgâr savurur; 2. perde havalanır, yıldırım çizgileri iner, sonra yere çakılır; 3. perde zincirlere sarınır, zincirler kırılınca açılır
const HIZ = [0, 0.1, -0.14, 0.2];
function kenar(e, m, dt) {
  const p = P(), d = hypot(p.x - IX, p.z - IZ); if ((m.kT = (m.kT || 0) - dt) <= 0) { m.kT = 1.1; G.fx.ring(IX, IZ, 12.7, '#9fd8ff', 1.2); } if (random() < dt * 22) { const a = random() * TAU; G.fx.spark(IX + cos(a) * 12.9, 0.2, IZ + sin(a) * 12.9, '#d8f0ff', 1, 0.6, 0.16, 2.2, 0.4, 2); }
  if (d > 12.3 && p.state !== 'dead' && (m.kv = (m.kv || 0) - dt) <= 0) { m.kv = 0.9; if (hurt(e.dmg * 0.4, IX + (p.x - IX) * 1.3, IZ + (p.z - IZ) * 1.3, e, 'magic') === true) { G.fx.flash(p.x, 1, p.z, '#cfe8ff', 2.4); A.play('zap', p.x, p.z); } }
}
function ruzgar(e, m, dt) {
  const p = P(), g = m.g; if (!g) { if ((m.gT -= dt) > 0 || m.uc || p.state === 'dead') return; m.g = { a: random() * TAU, t: 0 }; A.play('bigwarn'); UI.banner('Rüzgâr dönüyor', 'Çizgilerin aktığı yönün tersine yürü'); return; }
  g.t += dt; const it = g.t > 1.5, s = sin(g.a), c = cos(g.a); for (let i = 0; i < 2; i++) if (random() < dt * (it ? 60 : 34)) { const u = (random() - 0.5) * 24, v = (random() - 0.5) * 20; G.fx.spark(IX + c * u + s * v, 0.4 + random() * 1.6, IZ - s * u + c * v, it ? '#ffffff' : '#9fd8ff', 1, 0.1, 0.15, 0, 0.5, 0, s * (it ? 15 : 8), c * (it ? 15 : 8)); }
  if (it && p.state !== 'dead' && p.state !== 'dodge') { const v = (m.p === 3 ? 4 : 3.4) * (p.state === 'block' ? 0.45 : 1) * dt, x = p.x + s * v, z = p.z + c * v; if (!blocked(x, z, p.r)) { p.x = x; p.z = z; } } if (g.t > 3.2) { m.g = null; m.gT = m.p === 3 ? 7 : 10; }
}
function havada(e, m, dt) { // ikinci perde: yıldırım çizgileri
  const u = m.uc, p = P(); u.t += dt; e.inv = true; e.spd = 0; e.vx = e.vz = 0; e.dir += dt * 1.4; e.x += (IX - e.x) * min(1, dt * 2); e.z += (IZ - e.z) * min(1, dt * 2); e.gom = (e.gom || 0) + ((u.in ? 0 : -8) - (e.gom || 0)) * min(1, dt * (u.in ? 9 : 2.4)); e.st = 'rec'; e.t = 0; e.dur = 9;
  if (u.in) { e.x += (u.in[0] - e.x) * min(1, dt * 9); e.z += (u.in[1] - e.z) * min(1, dt * 9); if (u.t > 1.15) { e.gom = 0; m.uc = null; e.inv = false; e.pz = null; stun(e, 4.4); G.fx.text(e.x, e.c.h + 0.8, e.z, 'YERE ÇAKILDI', 'son', 27); G.shake = 0.9; G.fx.ring(e.x, e.z, 7, '#cfe8ff', 0.8); A.play('slam', e.x, e.z); } return true; }
  e.pz = ['Gökte: yıldırım çizgilerinin arasında dur', min(1, u.n / 5)];
  if ((u.k -= dt) <= 0) { if (u.n >= 5) { u.t = 0; u.in = [p.x, p.z]; { const d = hypot(p.x - IX, p.z - IZ); if (d > 9) u.in = [IX + (p.x - IX) * 9 / d, IZ + (p.z - IZ) * 9 / d]; } tehlike({ src: e, kind: 'circle', x: u.in[0], z: u.in[1], r: 4.2, dur: 1.15, dmg: e.dmg * 1.15, big: 1 }); return true; }
    const a = u.a + u.n * 0.52; u.n++; u.k = 1.75; for (const q of [0, PI / 2]) tehlike({ src: e, kind: 'rect', x: IX - sin(a + q) * 14, z: IZ - cos(a + q) * 14, dir: a + q, len: 28, w: 2.9, dur: 1.35, dmg: e.dmg * 0.8, line: true, renk: '#8fd0ff', big: 1 }); tehlike({ src: e, kind: 'circle', x: p.x, z: p.z, r: 2.1, dur: 1.35, dmg: e.dmg * 0.6, drop: true, renk: '#8fd0ff' }); A.play('bigwarn'); }
  return true;
}
const firtina = {
  adim(e, dt) {
    if (e.st === 'dead') return false; if (e.st === 'idle' || e.st === 'back') { if (e.pr) firtina.birak(e); return false; } const m = (e.pr ??= { p: 1, gT: 6 }); DON.w = HIZ[m.p]; kenar(e, m, dt); ruzgar(e, m, dt); if (m.uc) return havada(e, m, dt);
    if (m.L) { m.L = diri(m.L); m.zT -= dt; e.inv = true; bagIz(e, m.L, '#9fd8ff', dt); e.pz = [`Fırtına zincirleri: önce onları kır (${m.L.length})`, 1 - m.L.length / 3];
      if (!m.L.length || m.zT <= 0) { const k = !m.L.length; dagit(m.L); m.L = null; e.inv = false; e.pz = null; if (k) { stun(e, 5); G.fx.text(e.x, e.c.h + 0.8, e.z, 'ZİNCİRLER KOPTU', 'son', 27); G.fx.ring(e.x, e.z, 8, '#9fd8ff', 0.8); A.play('parry', e.x, e.z); return true; } e.hp = min(e.max, e.hp + e.max * 0.06); e.rage = true; UI.toast('Stormwing zincirlerden güç aldı ve öfkelendi'); } return false; }
    const k = e.hp / e.max; if (e.st !== 'chase') return false;
    if (m.p === 1 && k < 0.68) { m.p = 2; e.phase = 2; m.g = null; m.gT = 14; m.uc = { t: 0, n: 0, k: 1.5, a: random() * PI }; e.roar = 1; UI.banner('İkinci perde', 'Stormwing göğe çekildi'); A.mob(e.k, 'aggro', e.x, e.z, 1, true); G.shake = 0.8; say(e, 'uc', 'Yıldırım önce çizgisini gösterir. Çizgilerin arasındaki boşlukta dur, sonunda üstüne ineceği yerden çık'); return true; }
    if (m.p === 2 && k < 0.36) { m.p = 3; m.zT = 45; m.L = nesne(e, 'zincirb', 3, 8.6, random() * TAU); e.inv = true; UI.banner('Son perde', 'Zincirlerine sarındı, önce zincirleri kır'); A.play('chain', e.x, e.z); A.mob(e.k, 'aggro', e.x, e.z, 1, true); G.shake = 0.8; }
    return false;
  },
  birak(e) { const m = e.pr; e.pr = null; e.pz = null; e.gom = 0; e.inv = false; DON.w = 0; if (m) dagit(m.L); }, vur: () => 1,
};

// ---------- Kraliçe Isolde ----------
// 1. perde kraliçe: emirler; 2. perde fener: dönen ışık ve dört ayna; 3. perde unutulmuş adı: altı harf sırayla toplanır, o zamana dek vuruş işlemez olur
const AD = 'LINNET', HMLE = [[0.93, 'siginak'], [0.84, 'bagli'], [0.74, 'damga']]; let isin = null; const harfler = {};
function isinKur() { const g = new T.Group(), d = (w, o, y) => { const q = new T.PlaneGeometry(w, 14); q.rotateX(-PI / 2); q.translate(0, y, 7); return new T.Mesh(q, new T.MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: o, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); }; g.add(d(2.3, 0.34, 0.16), d(1.3, 0.5, 0.2), d(0.5, 0.75, 0.24)); g.visible = false; G.scene.add(g); return g; }
const harf = (h) => (harfler[h] ??= (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.font = '700 104px Grenze,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 12; x.strokeStyle = 'rgba(60,34,6,.9)'; x.strokeText(h, 64, 68); x.fillStyle = '#fff2c8'; x.fillText(h, 64, 68); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return new T.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false }); })());
const adYaz = (n) => [...AD].map((h, i) => (i < n ? h : '_')).join(' ');
function yerSec(uz) { const p = P(); for (let i = 0; i < 40; i++) { const a = random() * TAU, r = 3 + random() * 7.6, x = IX + cos(a) * r, z = IZ + sin(a) * r; if (hypot(x - p.x, z - p.z) > uz && !blocked(x, z, 0.7)) return [x, z]; } return [IX, IZ + 6]; }
function harfKoy(m) { const [x, z] = yerSec(4.5), g = new T.Group(), s = new T.Sprite(harf(AD[m.n])), w = glowSprite('#ffd98a', 3); s.scale.setScalar(1.5); s.position.y = 1.15; s.renderOrder = 7; w.position.y = 0.8; g.add(w, s); g.position.set(x, H(x, z), z); G.scene.add(g); m.h = { x, z, g, s }; G.fx.ring(x, z, 2.4, '#ffe0a0', 0.8); }
const harfAl = (m) => { if (m.h) { G.scene.remove(m.h.g); m.h = null; } };
function fener(e, m, dt) {
  const f = m.f, p = P(); m.L = diri(m.L); e.inv = true; e.spd = 0; e.vx = e.vz = 0; e.kx = e.kz = 0; e.x += (IX - e.x) * min(1, dt * 6); e.z += (IZ - e.z) * min(1, dt * 6); e.st = 'rec'; e.t = 0; e.dur = 9; e.roar = 0.6; f.t += dt; bagIz(e, m.L, '#ffd98a', dt); isin ??= isinKur();
  if (!m.L.length) { m.f = null; m.p = 2.5; e.inv = false; e.pz = null; e.roar = 0; isin.visible = false; stun(e, 5.6); G.fx.text(e.x, e.c.h + 0.8, e.z, 'IŞIK SÖNDÜ', 'son', 28); G.fx.shards(e.x, e.z, 3, 18, '#ffd98a', 0.9, 1.1); G.shake = 0.8; A.play('debris', e.x, e.z); return true; }
  // Işık önce soluk belirir, yön değiştirmeden önce durur
  const dur = f.t < 1.6 || f.dn > 0; if (f.dn > 0) { f.dn -= dt; if (f.dn <= 0) f.y = -f.y; } else if (f.t > 1.6 && (f.ds -= dt) <= 0) { f.ds = 6 + random() * 3; f.dn = 0.9; A.play('warn', e.x, e.z); } if (!dur) f.a += f.y * (0.62 + (4 - m.L.length) * 0.13) * dt;
  isin.visible = true; isin.position.set(IX, H(IX, IZ), IZ); isin.rotation.y = f.a; const o = dur ? 0.35 + 0.15 * sin(G.time * 14) : 1; isin.children.forEach((q, i) => { q.material.opacity = [0.34, 0.5, 0.75][i] * o; }); e.dir = f.a; e.pz = [`Fener: ışıktan kaç, aynaları kır (${m.L.length})`, 1 - m.L.length / 4];
  const d = hypot(p.x - IX, p.z - IZ), a = angD(atan2(p.x - IX, p.z - IZ), f.a); if (!dur && d < 14 && abs(a) < PI / 2 && abs(sin(a)) * d < 1.05 && p.state !== 'dead' && (f.v = (f.v || 0) - dt) <= 0) { f.v = 0.45; if (hurt(e.dmg * 0.5, IX, IZ, e, 'fire') === true) G.fx.flash(p.x, 1, p.z, '#ffe0a0', 2.6); }
  if ((f.d -= dt) <= 0) { f.d = 2.7; tehlike({ src: e, kind: 'circle', x: p.x, z: p.z, r: 2.1, dur: 1.15, dmg: e.dmg * 0.6, drop: true, renk: '#ffd98a' }); } return true;
}
function adsiz(e, m, dt) { // üçüncü perde
  const p = P(), h = m.h; if (m.tam) return; e.pz = [`Adını hatırlat: ${adYaz(m.n)}`, m.n / AD.length]; if (!h) { if ((m.hT -= dt) <= 0) harfKoy(m); return; } h.s.position.y = 1.15 + sin(G.time * 3) * 0.12; if (random() < dt * 8) G.fx.spark(h.x, 0.4, h.z, '#ffe0a0', 1, 0.5, 0.14, 1.4, 0.8, -0.5);
  if (hypot(p.x - h.x, p.z - h.z) > 1.35 || p.state === 'dead') return; G.fx.text(h.x, 2.2, h.z, AD[m.n], 'krit', 46); G.fx.ring(h.x, h.z, 3, '#ffe0a0', 0.6); A.play('rare'); harfAl(m); m.n++; m.hT = 1.1; healBy(p.max * 0.04); p.en = min(100, p.en + 12);
  if (m.n < AD.length) return; m.tam = 1; e.pz = null; UI.banner('Linnet', 'Adını duydu ve durdu'); G.slow = 0.5; G.slowK = 0.3; G.shake = 0.6; stun(e, 7.5); e.rage = false; for (let i = 1; i < 4; i++) G.fx.ring(e.x, e.z, i * 3.4, '#fff0c0', 0.7 + i * 0.2); G.fx.spark(e.x, 1.4, e.z, '#fff0c0', 80, 6, 0.24, 5, 1.2, 1); A.play('level');
}
const isolde = {
  adim(e, dt, d) {
    if (e.st === 'dead') return false; if (e.st === 'idle' || e.st === 'back') { if (e.pr) isolde.birak(e); return false; } const m = (e.pr ??= { p: 1, i: 0 }), k = e.hp / e.max, bos = e.st === 'chase' && !e.bag && !e.bm?.sig && !e.bm?.kir;
    if (m.f) return fener(e, m, dt); if (m.p === 3) adsiz(e, m, dt); if (!bos) return false;
    if (m.p === 1 && m.i < HMLE.length && k < HMLE[m.i][0] && k > 0.67 && d < 14) { BS.hamle(e, HMLE[m.i++][1]); return true; }
    if (m.p === 1 && k < 0.67) { m.p = 2; e.phase = 2; if (e.bm) e.bm.dam = 0; m.f = { t: 0, a: atan2(P().x - IX, P().z - IZ) + PI, y: 1, ds: 7, d: 3.4 }; m.L = nesne(e, 'isikayna', 4, 8.4, PI / 4); G.fx.ring(IX, IZ, 12, '#ffd98a', 1); UI.banner('İkinci perde: Fener', 'Işıkla birlikte dön, dört aynayı kır'); A.mob(e.k, 'aggro', e.x, e.z, 1, true); G.shake = 0.9; say(e, 'fener', 'Işık durunca yön değiştirecek demektir. Aynalara ışığın arkasından yaklaş'); return true; }
    if (m.p === 2.5 && k < 0.34) { m.p = 3; m.n = 0; m.hT = 0.6; e.rage = true; UI.banner('Son perde: Unutulmuş Ad', 'Yerdeki harfleri sırayla topla'); A.mob(e.k, 'aggro', e.x, e.z, 1, true); G.shake = 0.8; say(e, 'ad', 'Kılıç artık ona işlemiyor. Altı harfi topla, adını duyunca duracak'); }
    if (m.p === 3 && !m.tam && (m.dT = (m.dT ?? 9) - dt) <= 0 && d < 14) { m.dT = 13; BS.hamle(e, 'damga'); return true; }
    return false;
  },
  birak(e) { const m = e.pr; e.pr = null; e.pz = null; e.inv = false; if (isin) isin.visible = false; if (m) { harfAl(m); dagit(m.L); } },
  vur: (e) => (e.pr?.p === 3 ? (e.pr.tam ? 1.4 : 0.4) : 1),
  // Adını duymadan yıkılmaz
  yedi(e) { const m = e.pr; if (e.hp < e.max * 0.05 && !(m?.p === 3 && m.tam)) e.hp = Math.ceil(e.max * 0.05); },
};
export const PRD = { firtina, isolde };
export const temizle = () => { DON.w = 0; if (isin) isin.visible = false; };
