// Vaelmoor yaratıklarının huyları. Sıradan yaratık yapay zekâsı game.js içindedir; buradaki her tür onun üstüne kendi davranışını ekler.
// pusu sazda saklanır, fener kandırıp yutar, heykel bakınca donar, can önden vurulunca çınlar, uclu üç kişilik ekip kurar, hirsiz ganimeti kaçırır.
// Patronlar: canci çan çalıp tayfa kaldırır, deniz güvertenin çevresinde yüzer, ayna vuruşunun yansımasını gösterir.
import * as T from '../vendor/three.module.min.js';
import * as A from './audio.js';
import * as UI from './ui.js';
import { G, spawnMinion, stun, hurt, take, saldir, tehlike } from './game.js';
import { H, collide, glowSprite } from './world.js';
import { merge } from './geo.js';
import { propMat } from './models.js';
import * as H2 from './huy2.js';
import { PRD } from './perde.js';

const { sin, cos, hypot, atan2, abs, min, max, random, exp, PI } = Math, angD = (a, b) => { let d = (a - b) % (PI * 2); if (d > PI) d -= PI * 2; if (d < -PI) d += PI * 2; return d; }, rnd = (a, b) => a + random() * (b - a);
let sc = null; export const init = (s) => { sc = s; H2.init(s); };
const huy = (e) => e.c.huy;
// Türe göre saldırı seçimi; null dönerse game.js kendi seçer
export function sec(e, d) {
  if (huy(e) !== 'uclu') return null; e.rol ??= (rolN = (rolN + 1) % 3); if (e.rol === 0 && !(P().ag > 0) && d > 3 && G.time > (G.agT || 0)) { G.agT = G.time + 5; return 'ag'; } if (e.rol === 1 && d > 3.4) return 'kanca'; return 'chop';
}
let rolN = 0; const P = () => G.P;

// ---------- Her kare, düşmanın kendi hesabından önce. true: bu karede başka bir şey yapılmaz ----------
export function adim(e, dt, d, to) {
  const f = ADIM[huy(e)] || H2.ADIM[huy(e)] || PRD[huy(e)]?.adim; return f ? f(e, dt, d, to) : false;
}
const goz = (e, on, c, y, z, r = 0.55, s = 0.13) => { if (!e.gz && on) { e.gz = [-1, 1].map((k) => { const m = glowSprite(c, r); m.userData.k = k * s; m.renderOrder = 6; sc.add(m); return m; }); } if (!e.gz) return; for (const m of e.gz) { m.visible = on; if (on) { const a = e.yaw ?? e.dir, k = m.userData.k * (e.sc || 1); m.position.set(e.x + sin(a) * z + cos(a) * k, H(e.x, e.z) + y, e.z + cos(a) * z - sin(a) * k); m.material.opacity = sin(G.time * 0.9 + e.hx) > 0.985 ? 0 : 0.95; } } };
export function birak(e) { H2.birak(e); PRD[huy(e)]?.birak(e); if (e.gz) { for (const m of e.gz) sc.remove(m); e.gz = null; } if (e.isik) { sc.remove(e.isik); e.isik = null; } e.gom = 0; if (e.cal?.length) { for (const l of e.cal) l.it ? take(l.it) : (G.S.gold += l.gold); UI.toast('Karga uzaklaşırken çaldıklarını düşürdü', 2600); UI.sync(); e.cal = null; } if (e.golge) { sc.remove(e.golge); e.golge = null; } }
const ADIM = {
  // Saz Pusucusu: beklerken yalnız gözleri görünür. Kaçırdığı atılıştan sonra yeniden saza dalar
  pusu(e, dt, d, to) {
    const yan = e.yan > 0, sakli = (e.st === 'idle' && !yan) || e.sak > 0; e.gom = (e.gom || 0) + ((sakli ? e.c.h * 0.86 : 0) - (e.gom || 0)) * min(1, dt * (sakli ? 5 : 16)); goz(e, sakli && d < 24, '#ff4a2a', 0.62, 0.5);
    if (sakli && random() < dt * 1.6) G.fx.spark(e.x + rnd(-0.6, 0.6), 1.1, e.z + rnd(-0.6, 0.6), '#c8643a', 1, 0.5, 0.12, 0.8, 0.8, 2);
    if (yan && e.sak > 0) { e.sak = 0; stun(e, 1.4); G.fx.text(e.x, 2, e.z, 'SAZ TUTUŞTU', '#ff9a4a', 16); }
    if (e.st === 'chase' && e.gom > e.c.h * 0.4 && !e.uy) { e.uy = 1; G.fx.spark(e.x, 0.8, e.z, '#d8784a', 22, 3, 0.16, 3.4, 0.7, 5); A.play('vines', e.x, e.z); } if (e.gom < 0.2) e.uy = 0;
    if (e.sak > 0) { e.sak -= dt; const a = to + PI + e.sy * (1.3 + e.sak * 0.4), v = 6.4; e.x += sin(a) * v * dt * (d > 7 ? -0.4 : 1); e.z += cos(a) * v * dt * (d > 7 ? -0.4 : 1); collide(e, 0.5); e.dir = to; e.spd = v; if (e.sak <= 0) { e.st = 'chase'; e.cd = 0; e.t = 0; } return true; }
    if (e.st === 'rec' && !yan && e.t > 0.45 && e.at?.p === 'lunge' && !e.sd) { e.sd = 1; if (random() < 0.6) { e.sak = rnd(1.3, 2); e.sy = random() < 0.5 ? 1 : -1; G.fx.spark(e.x, 0.6, e.z, '#c8643a', 16, 2.6, 0.15, 2.4, 0.6, 4); return true; } } if (e.st === 'wind') e.sd = 0; return false;
  },
  // Fenerci: başındaki ışık dost feneri gibi sallanır; ağzını açınca seni içine çeker
  fener(e, dt, d, to) {
    if (!e.isik) { e.isik = glowSprite(e.c.shot, 3.2); sc.add(e.isik); } const kr = e.st === 'wind' || e.st === 'act', y = H(e.x, e.z) + e.c.h * 1.12 + sin(G.time * 1.7 + e.hx) * 0.12; e.isik.position.set(e.x + sin(e.dir) * 0.8 * (e.sc || 1), y, e.z + cos(e.dir) * 0.8 * (e.sc || 1)); e.isik.visible = d < 34; e.isik.material.opacity = kr ? 0.35 + 0.5 * abs(sin(G.time * 16)) : 0.75 + 0.2 * sin(G.time * 2.3);
    if (e.st === 'idle' && d < 4.2 && P().state !== 'dead') { e.st = 'chase'; e.t = 0; e.cd = 0; saldir(e, 'gulpbig'); G.fx.text(e.x, e.c.h + 0.6, e.z, 'AĞZI AÇILDI', '#ffd98a', 17); return false; }
    if (e.st === 'idle' && e.aggro <= 0) return d < e.c.sight + 2 && bekle(e, dt, to);
    if (e.st === 'wind' && e.at?.p === 'gulp' && d > 1.6 && d < 6.5 && P().state !== 'dodge') { const v = 2.3 * dt; const o = { x: P().x - sin(to) * v, z: P().z - cos(to) * v }; collide(o, P().r); P().x = o.x; P().z = o.z; if (random() < dt * 26) G.fx.spark(P().x + rnd(-1, 1), rnd(0.2, 1.4), P().z + rnd(-1, 1), '#ffe6b0', 1, 0.2, 0.12, 0, 0.4, 0, -sin(to) * 5, -cos(to) * 5); }
    return false;
  },
  // Tuz Heykeli: sen bakarken taş kesilir. Uzun bakarsan çatlar ve kısa süre kurtulur
  heykel(e, dt, d) {
    const p = P(), bak = d < 15 && p.state !== 'dead' && abs(angD(atan2(e.x - p.x, e.z - p.z), p.dir)) < 0.95, sab = e.k === 'tuzheykel' ? 3.4 : 2.1; e.kurt = max(0, (e.kurt || 0) - dt);
    if (e.st === 'idle' || e.st === 'back' || e.st === 'stun') return false; if (!bak || e.kurt > 0 || e.st === 'wind') { if (!bak) e.bk = max(0, (e.bk || 0) - dt * 1.5); e.dn = 0; return false; }
    e.bk = (e.bk || 0) + dt; if (!e.dn) { e.dn = 1; G.fx.spark(e.x, 1, e.z, '#eef4f4', 8, 1, 0.12, 0.6, 0.5, 2); } if (random() < dt * 5) G.fx.spark(e.x + rnd(-0.3, 0.3), rnd(0.6, 1.8), e.z + rnd(-0.3, 0.3), '#f4f8f8', 1, 0.15, 0.08, 0, 0.8, 5);
    if (e.bk > sab) { e.bk = 0; e.kurt = 2.4; A.play('debris', e.x, e.z); G.fx.spark(e.x, 1.1, e.z, '#ffffff', 24, 2.6, 0.14, 3, 0.7, 8); G.fx.text(e.x, 2.3, e.z, 'ÇATLADI', '#eef4f4', 17); return false; }
    e.spd = 0; e.vx = e.vz = 0; e.kx *= exp(-9 * dt); e.kz *= exp(-9 * dt); e.x += e.kx * dt; e.z += e.kz * dt; if (e.st === 'rec' || e.st === 'act') { e.st = 'chase'; e.t = 0; } e.cd = max(e.cd, 0.2); e.dur ??= 0; e.t -= dt; return true;
  },
  // Kancalı Korsan: ağı atan, çeken, vuran
  uclu(e) { e.rol ??= (rolN = (rolN + 1) % 3); return false; },
  // Tuz Kargası: yerdeki ganimeti kapıp kaçar, düşürülünce hepsini geri bırakır
  hirsiz(e, dt, d, to) {
    if (e.st === 'stun' || e.st === 'wind' || e.st === 'act') return false;
    if (e.kacT > 0) { e.kacT -= dt; const a = to + PI + sin(G.time * 1.3 + e.hx) * 0.5, v = e.c.speed * 1.02; e.dir += angD(a, e.dir) * min(1, dt * 6); e.x += sin(e.dir) * v * dt; e.z += cos(e.dir) * v * dt; collide(e, 0.4); e.spd = v; e.st = 'chase'; e.aggro = 3; if (random() < dt * 14) G.fx.spark(e.x, 1.7, e.z, '#ffd76a', 1, 0.3, 0.14, 0.5, 0.7, 2); if (hypot(e.x - e.hx, e.z - e.hz) > 26) { e.hx = e.x; e.hz = e.z; } return true; }
    if (e.cal?.length > 3 || (e.st !== 'idle' && e.st !== 'chase')) return false; let L = null, b = 11; for (const l of G.loot) if (!l.key && l.t > 0.8 && !l.dead) { const q = hypot(l.x - e.x, l.z - e.z); if (q < b && hypot(l.x - P().x, l.z - P().z) > 1.4) { b = q; L = l; } } if (!L) return false;
    const a = atan2(L.x - e.x, L.z - e.z), v = e.c.speed; e.dir += angD(a, e.dir) * min(1, dt * 9); e.x += sin(e.dir) * v * dt; e.z += cos(e.dir) * v * dt; collide(e, 0.4); e.spd = v; if (e.st === 'idle') { e.st = 'chase'; e.aggro = 4; }
    if (b < 0.9) { L.dead = true; sc.remove(L.g); (e.cal ??= []).push(L); e.kacT = 5.5; A.play('coin', e.x, e.z); G.fx.text(e.x, 2.4, e.z, 'KAPTI!', '#ffd76a', 18); if (!G.S.stat.kargaT) { G.S.stat.kargaT = 1; UI.toast('Tuz Kargası ganimetini kaptı. Düşürürsen hepsini geri verir', 4200); } } return true;
  },
  can: () => false,
  // Çan Taşıyan: belirli aralıkla çanını kaldırır. O an yeterince sert vurulursa çan susar
  canci(e, dt) {
    if (e.st === 'dead' || e.st === 'idle' || e.st === 'back') return false; const L = G.enemies.filter((m) => m.k === 'cinlayan' && m.st !== 'dead'); e.yalniz = !L.length;
    if (e.canT > 0) {
      e.canT -= dt; e.spd = 0; e.vx = e.vz = 0; e.roar = 0.4; if (random() < dt * 20) G.fx.ring(e.x, e.z, 2 + (2.2 - e.canT) * 1.6, '#ffd76a', 0.4);
      if (e.canH >= e.max * 0.035) { e.canT = 0; e.canB = G.time + 20; stun(e, 3.4); G.fx.text(e.x, e.c.h + 0.5, e.z, 'ÇAN SUSTU', '#ffe08a', 30); A.play('debris', e.x, e.z); G.fx.ring(e.x, e.z, 6, '#ffe08a', 0.7); return false; }
      if (e.canT <= 0) { e.roar = 0; e.canB = G.time + 13; A.play('can', e.x, e.z); G.fx.ring(e.x, e.z, 9, '#7fd0c0', 0.9); G.shake = 0.6; for (let i = 0; i < (e.phase === 2 ? 2 : 1); i++) if (L.length + i < 4) { const a = random() * 6.3; spawnMinion('cinlayan', max(1, e.lvl - 2), e.x + cos(a) * 5, e.z + sin(a) * 5); } e.st = 'chase'; e.t = 0; } return true;
    }
    if ((e.canB ??= G.time + 6) < G.time && e.st === 'chase') { e.canT = 2.2; e.canH = 0; A.play('can2', e.x, e.z); G.fx.text(e.x, e.c.h + 0.6, e.z, 'ÇANI KALDIRIYOR', '#ffd76a', 20); if (!e.dedi) { e.dedi = 1; UI.toast('Çanı kaldırdığında sert vur: susturursan tayfası kalkmaz', 4600); } } return false;
  },
  ayna: () => false,
  // Leviathan: güverteye çıkmaz. Yüzer, güverteye saldırır, dalıp başka köşeden çıkar
  deniz(e, dt, d, to) {
    const [gx, gz] = GV, p = P(); e.hx = e.x; e.hz = e.z; if (!e.lv) { e.lv = 'yuz'; e.lt = 0; e.kose = 0; e.gom = 0; e.can0 = 0; yerles(e, 0); e.golge = new T.Mesh(new T.CircleGeometry(1, 28), new T.MeshBasicMaterial({ color: '#03181c', transparent: true, opacity: 0.62, depthWrite: false })); e.golge.rotation.x = -PI / 2; e.golge.renderOrder = 5; sc.add(e.golge); }
    e.lt += dt; e.spd = 0; e.kx = e.kz = 0; const y0 = SU; e.yy = y0; if (e.phase === 1 && e.hp < e.max * 0.5) { e.phase = 2; UI.banner('İkinci faz', 'Leviathan daha sık dalıyor'); G.shake = 1; A.mob(e.k, 'aggro', e.x, e.z, 1, true); for (const q of [-1, 1]) spawnMinion('korsan', max(1, e.lvl - 2), gx + q * 4, gz + rnd(-6, 6)); }
    const dal = e.lv === 'dal'; e.gom += ((dal ? 9 : e.lv === 'sers' ? 1.7 : 0) - e.gom) * min(1, dt * (dal ? 3 : 4.6)); e.golge.visible = dal; e.golge.position.set(e.x, SU + 0.09, e.z); { const s = dal && e.dur0 ? 3.4 + sin(G.time * 9) * 0.25 : 2.7; e.golge.scale.set(s, s * 1.5, 1); e.golge.material.opacity = e.dur0 ? 0.86 : 0.55; }
    if (dal) {
      if (e.lt < e.dalT) { e.aci += (e.phase === 2 ? 1.5 : 1.15) * e.yon * dt; const q = halka(e.aci); e.x = q[0]; e.z = q[1]; if (random() < dt * 16) G.fx.spark(e.x + rnd(-2, 2), 1.1, e.z + rnd(-2, 2), '#dff6f6', 1, 0.6, 0.2, 1.6, 0.6, 5); const k = yakin(e.x, e.z); if (e.lt > e.dalT - 0.25) { e.kose = k; const w = kenar(k); e.x = w[0]; e.z = w[1]; e.dur0 = 1; e.lt = e.dalT; A.play('bigwarn'); G.fx.ring(gx + KOSE[k][0], gz + KOSE[k][1], 2.6, '#ffd76a', 1.2); } }
      else { const [wx, wz] = kenar(e.kose); if (random() < dt * 40) G.fx.spark(wx + rnd(-2, 2), 1.4, wz + rnd(-2, 2), '#ffffff', 2, 1.6, 0.22, 3.4, 0.6, 7); if (e.lt > e.dalT + PENC) { e.lv = 'yuz'; e.lt = 0; e.dur0 = 0; e.cd = 0.7; A.play('splat', e.x, e.z); G.shake = 0.8; dalga(e); } }
      return true;
    }
    if (e.lv === 'sers') { e.st = 'stun'; e.dur = 9; e.t = 0; if (e.lt > 4.6) { e.lv = 'dal'; e.lt = 0; dalB(e); e.st = 'chase'; } return true; }
    if (e.st === 'stun') { e.t += 0; if (e.t >= e.dur) { e.st = 'chase'; e.down = false; } return true; }
    e.dir += angD(to, e.dir) * min(1, dt * 3); if (e.st === 'idle' || e.st === 'back') { e.st = 'chase'; e.t = 0; } if (e.st === 'wind') { if (e.t >= e.dur) { if (e.at.shoot) saldir(e, null); if (e.at.id === 'isir') e.isT = 0.35; e.st = 'rec'; e.t = 0; e.dur = e.at.rec; } return true; } if (e.st === 'rec') { if (e.t >= e.dur) { e.st = 'chase'; e.t = 0; e.cd = e.c.cool * rnd(0.5, 1); } return true; }
    e.cd -= dt; if (e.lt > (e.phase === 2 ? 9 : 12) || e.hp < e.max * (1 - (e.can0 + 1) * 0.17)) { e.can0 = Math.floor((1 - e.hp / e.max) / 0.17); e.lv = 'dal'; e.lt = 0; dalB(e); A.mob(e.k, 'atk', e.x, e.z, 1, true); return true; }
    if (e.cd <= 0 && p.state !== 'dead') { const o = d < 9 ? ['isir', 'isir', 'spit3', 'pools'] : ['spit3', 'pools', 'spit3', 'rain']; saldir(e, o[random() * o.length | 0]); } return true;
  },
};
const bekle = (e, dt, to) => { e.dir += angD(to, e.dir) * min(1, dt * 1.6); return false; };

// ---------- Leviathan'ın güvertesi ----------
export const GV = [8, 118], KOSE = [[-4.6, 7], [4.8, 6.4], [-5, -3.4], [5, -4.2]], PENC = 1.35; let SU = -0.4; export const suYeri = (y) => { SU = y; };
const halka = (a) => [GV[0] + cos(a) * 12.4, GV[1] + sin(a) * 15], kenar = (k) => [GV[0] + Math.sign(KOSE[k][0]) * 10.6, GV[1] + KOSE[k][1]];
const yakin = (x, z) => { let b = 0, bd = 1e9; KOSE.forEach((_, i) => { const [a, c] = kenar(i), d = hypot(a - x, c - z); if (d < bd) { bd = d; b = i; } }); return b; };
const yerles = (e, k) => { const [x, z] = kenar(k); e.kose = k; e.x = x; e.z = z; };
function dalB(e) { e.aci = atan2((e.z - GV[1]) / 15, (e.x - GV[0]) / 12.4); e.yon = random() < 0.5 ? 1 : -1; e.dalT = rnd(3.4, 5.2) * (e.phase === 2 ? 0.8 : 1); e.dur0 = 0; e.st = 'chase'; if (!e.anl) { e.anl = 1; UI.toast('Daldı! Gölgesini izle, durunca en yakın zıpkına koş', 5200); } }
function dalga(e) { const [x, z] = kenar(e.kose), a = atan2(GV[0] - x, GV[1] - z); tehlike({ src: e, dmg: e.dmg * 0.8, dur: 0.75, kind: 'rect', x: x + sin(a) * 1.6, z: z + cos(a) * 1.6, dir: a, len: 15, w: 5.4, big: 1 }); G.fx.spark(x, 2, z, '#e8fafa', 60, 5, 0.3, 6, 1, 8); }
export const leviathan = () => G.enemies.find((e) => e.k === 'leviathan' && e.st !== 'dead');
export function spots(t) {
  H2.spots(t);   const e = leviathan(); if (!e) return; KOSE.forEach(([x, z], i) => { const X = GV[0] + x * 0.82, Z = GV[1] + z; t(X, Z, 'Zıpkını at', () => zipkin(e, i), 0.6); });
}
function zipkin(e, i) {
  if (G.time < (e.zpT || 0)) return UI.toast('Zıpkın yeniden bağlanıyor', 1400); const [x, z] = KOSE[i], X = GV[0] + x, Z = GV[1] + z, dogru = e.lv === 'dal' && e.dur0 && e.kose === i; e.zpT = G.time + (dogru ? 4 : 2.2); P().dir = atan2(e.x - X, e.z - Z); P().grab = 0.4; A.play('throw', X, Z); for (let k = 1; k < 9; k++) G.fx.spark(X + (kenar(i)[0] - X) * k / 9, 1.9, Z + (kenar(i)[1] - Z) * k / 9, '#ffe6b0', 2, 0.5, 0.14, 0.4, 0.35, 1);
  if (!dogru) return UI.toast(e.lv === 'dal' ? 'Zıpkın boş suya düştü. Gölgenin durmasını bekle' : 'Yüzeydeyken derisi geçit vermiyor. Dalmasını bekle', 2600);
  e.lv = 'sers'; e.lt = 0; e.dur0 = 0; e.st = 'stun'; e.dur = 9; const v = Math.round(e.max * 0.085); e.hp = max(1, e.hp - v); G.fx.text(e.x, 3.4, e.z, v, 'krit', 44, { ust: 'ZIPKIN' }); G.slow = 0.4; G.slowK = 0.25; G.shake = 1; A.mob(e.k, 'hurt', e.x, e.z, 1, true); G.fx.spark(e.x, 2, e.z, '#e8fafa', 60, 6, 0.3, 6, 1, 8); UI.toast('Tam isabet! Güverteye serildi, şimdi vur', 2600);
}

// ---------- Vuruş ----------
// Hasar çarpanı döner. on: darbe önden mi geldi
export function vur(e, a, on, nth) {
  const h = huy(e); if (!h) return 1; 
if (H2.ADIM[
h]
) 
return H2.vur(e);
 if (PRD[h]) return PRD[h].vur(e);
  if (h === 'can' && on && !a.uz && e.st !== 'rec' && e.st !== 'stun') {
    A.play(e.c.big ? 'can' : 'can2', e.x, e.z); G.fx.ring(e.x, e.z, 2.6, '#ffd98a', 0.4); if (!nth) { e.cn = (e.cn || 0) + 1; if (e.cn >= 3 && G.time > (G.cinT || 0) && P().state !== 'dead') { e.cn = 0; G.cinT = G.time + 6; P().sag = 0.75; P().sl = max(P().sl || 0, 1.1); G.shake = 0.4; G.fx.text(P().x, 2.3, P().z, 'KULAĞIN ÇINLADI', '#ffe08a', 19); if (!G.S.stat.canT) { G.S.stat.canT = 1; UI.toast('Kabuğu çınlıyor. Arkasına geç ya da kıskacını kapattıktan sonra karnına vur', 4600); } } } return 0.4;
  }
  if (h === 'can' && (e.st === 'rec' || e.st === 'stun')) { if (!nth && random() < 0.35) G.fx.text(e.x, e.c.h + 0.6, e.z, 'KARNI AÇIK', '#ffcf8a', 15); return 1.5; }
  if (h === 'heykel') return e.dn && !(a.heavy || a.fin) ? 0.55 : 1; if (h === 'pusu') return e.yan > 0 ? 1.5 : e.sak > 0 || e.st === 'idle' ? 1.25 : 1;
  if (h === 'canci') { if (e.canT > 0) e.sayC = 1; return e.yalniz ? 1 : 0.7; } if (h === 'deniz') return e.lv === 'dal' ? 0 : e.lv === 'sers' ? 1.45 : 0.75; return 1;
}
export const kir = H2.kir;
export const yedi = (e, dmg) => { PRD[huy(e)]?.yedi?.(e); if (e.canT > 0) e.canH = (e.canH || 0) + dmg; };
export function oldu(e) { H2.oldu(e); if (e.cal?.length) { for (const l of e.cal) { Object.assign(l, { dead: false, x: e.x, z: e.z, vx: rnd(-3, 3), vz: rnd(-3, 3), y: 0.8, vy: 6, t: 0 }); sc.add(l.g); G.loot.push(l); } e.cal = null; G.fx.text(e.x, 2.6, e.z, 'HEPSİ GERİ!', '#ffd76a', 20); } birak(e); }

// ---------- Cam Yürüyen: yansıyan vuruş ----------
// Kimi vuruşun izi bedeninin öbür yanında, mavi görünür; hasar karşı tarafa iner
export const yansir = (e, a) => huy(e) === 'ayna' && (a.kind === 'cone' || a.kind === 'rect' || (a.kind === 'circle' && a.off)) && random() < (e.phase === 2 ? 0.6 : 0.42);
export function iz(h) { const e = h.src, s = { ...h, dir: h.dir + PI, x: 2 * e.x - h.x, z: 2 * e.z - h.z, renk: '#4ac8ff' }; if (!e.ydi) { e.ydi = 1; UI.toast('Mavi iz bir yansıma: vuruş tam karşı tarafa iner, izin içine gir', 5200); } return G.fx.warn(s); }

// ---------- Oyuncuya atılan ağ ve kanca ----------
let ag = null;
const agMesh = () => { const L = []; for (let i = 0; i < 5; i++) L.push(['tor', [0.62 - abs(i - 2) * 0.12, 0.018, 18], '#cdb98c', [0, 0.35 + i * 0.36, 0], [1.571, 0, 0]]); for (let i = 0; i < 7; i++) L.push(['tor', [0.92, 0.016, 26], '#b9a474', [0, 1.05, 0], [0, i * 0.449, 0], [0.66, 1, 1]]); for (let i = 0; i < 8; i++) L.push(['ball', [0.07, 8], '#6a5a44', [cos(i * 0.785) * 0.6, 0.1, sin(i * 0.785) * 0.6]]); const m = new T.Mesh(merge(L), propMat); m.visible = false; sc.add(m); return m; };
export const agHazir = () => (ag ??= agMesh());
export function isabet(s) { // atışın kendi etkisi. s.tur: ag, kanca
  const p = P(); if (s.tur === 'ag') { p.ag = 2.4; p.agN = 3; A.play('vines'); G.fx.text(p.x, 2.3, p.z, 'AĞ! SALDIR, KES', '#ffe0a0', 20); } else if (s.tur === 'kanca') { const e = s.src; if (!e || e.st === 'dead') return; p.cek = { e, t: 0.42 }; A.play('metal', p.x, p.z); }
}
export const agKes = () => { const p = P(); if (!(p.ag > 0)) return false; p.agN--; A.play('ui'); G.fx.spark(p.x, 1.1, p.z, '#e0cc9a', 9, 2, 0.1, 2, 0.4, 6); if (p.agN <= 0) { p.ag = 0; A.play('item'); G.fx.text(p.x, 2.3, p.z, 'KESTİN', '#8dff9a', 20); } return true; };
export function oyuncu(dt) {
  H2.update(dt);   const p = P(); if (p.ag > 0) { p.ag -= dt; if (p.state === 'dead') p.ag = 0; } if (ag) { ag.visible = p.ag > 0; if (ag.visible) { ag.position.set(p.x, H(p.x, p.z), p.z); ag.rotation.y = sin(G.time * 7) * 0.12; ag.scale.setScalar(1 + sin(G.time * 11) * 0.02); } }
  if (p.sag > 0) p.sag -= dt; if (p.cek) { const { e } = p.cek; p.cek.t -= dt; const d = hypot(e.x - p.x, e.z - p.z), a = atan2(e.x - p.x, e.z - p.z); if (p.cek.t <= 0 || d < 1.9 || e.st === 'dead' || p.state === 'dodge') p.cek = null; else { const o = { x: p.x + sin(a) * 13 * dt, z: p.z + cos(a) * 13 * dt }; collide(o, p.r); p.x = o.x; p.z = o.z; if (random() < dt * 50) G.fx.spark(p.x + sin(a) * random() * d, 1.1, p.z + cos(a) * random() * d, '#d8c8a0', 1, 0.1, 0.09, 0, 0.25, 0); } }
}
export const bagli = () => P().ag > 0 || P().sag > 0;
